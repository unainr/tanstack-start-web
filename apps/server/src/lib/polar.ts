const baseUrl = (env: CloudflareBindings) =>
	env.POLAR_SERVER === "production" ? "https://api.polar.sh" : "https://sandbox-api.polar.sh";

const headers = (env: CloudflareBindings) => ({
	Authorization: `Bearer ${env.POLAR_ACCESS_TOKEN}`,
	"Content-Type": "application/json",
});

// returns the hosted checkout URL
export async function createProCheckout(
	env: CloudflareBindings,
	opts: { userId: string; successUrl: string },
) {
	const res = await fetch(`${baseUrl(env)}/v1/checkouts/`, {
		method: "POST",
		headers: headers(env),
		body: JSON.stringify({
			products: [env.POLAR_PRO_PRODUCT_ID],
			external_customer_id: opts.userId, // links the purchase to this Clerk user
			success_url: opts.successUrl,
		}),
	});
	if (!res.ok) throw new Error(`Polar checkout failed: ${res.status} ${await res.text()}`);
	const data = (await res.json()) as { url: string };
	return data.url;
}

type PolarOrder = {
	status?: string;
	paid?: boolean;
	product_id?: string;
	product?: { id: string };
	subscription_id?: string | null;
};

// true if this Clerk user has Pro: an active/trialing subscription,
// OR a paid one-time order for the Pro product
export async function hasProPlan(env: CloudflareBindings, userId: string) {
	const res = await fetch(
		`${baseUrl(env)}/v1/customers/external/${encodeURIComponent(userId)}/state`,
		{ headers: headers(env) },
	);

	if (res.status === 404) {
		console.log("[polar] no customer with this external id:", userId);
		return false; // never bought anything yet
	}
	if (!res.ok) {
		console.error("[polar] state error:", res.status, await res.text());
		throw new Error(`Polar state failed: ${res.status}`);
	}

	const state = (await res.json()) as {
		id: string; // Polar customer id
		active_subscriptions?: { status: string; product_id: string }[];
	};

	// 1) recurring subscription
	const hasSubscription = (state.active_subscriptions ?? []).some(
		(s) =>
			s.product_id === env.POLAR_PRO_PRODUCT_ID &&
			(s.status === "active" || s.status === "trialing"),
	);
	if (hasSubscription) return true;

	// 2) one-time purchase: a paid order for the Pro product with no subscription
	const ordersRes = await fetch(
		`${baseUrl(env)}/v1/orders/?customer_id=${encodeURIComponent(state.id)}&limit=100`,
		{ headers: headers(env) },
	);
	if (!ordersRes.ok) {
		console.error("[polar] orders error:", ordersRes.status, await ordersRes.text());
		return false;
	}
	const orders = (await ordersRes.json()) as { items?: PolarOrder[] };

	// DEBUG: remove once everything works
	console.log(
		"[polar] orders:",
		JSON.stringify(
			(orders.items ?? []).map((o) => ({
				product: o.product_id ?? o.product?.id,
				status: o.status,
				paid: o.paid,
				subscription: o.subscription_id,
			})),
		),
		"| expected product:",
		env.POLAR_PRO_PRODUCT_ID,
	);

	return (orders.items ?? []).some(
		(o) =>
			(o.product_id ?? o.product?.id) === env.POLAR_PRO_PRODUCT_ID &&
			(o.status === "paid" || o.paid === true) &&
			!o.subscription_id,
	);
}