import { useEffect, useState } from "react";
import { useParams, useRouterState } from "@tanstack/react-router";
import { useSalons } from "#/modules/salons/hooks/use-create-salons";

const STORAGE_KEY = "dashboard:active-salon-id";

export function useActiveSalon() {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const search = useRouterState({
		select: (s) => s.location.search as Record<string, unknown>,
	});
	const params = useParams({ strict: false }) as { salonsId?: string };

	const urlSalonId =
		(typeof params.salonsId === "string" && params.salonsId) ||
		(typeof search?.salonId === "string" && search.salonId) ||
		"";

	const [storedSalonId, setStoredSalonId] = useState<string>("");

	useEffect(() => {
		try {
			const saved = window.localStorage.getItem(STORAGE_KEY);
			if (saved) setStoredSalonId(saved);
		} catch {
			// ignore storage errors
		}
	}, []);

	useEffect(() => {
		if (!urlSalonId) return;
		setStoredSalonId(urlSalonId);
		try {
			window.localStorage.setItem(STORAGE_KEY, urlSalonId);
		} catch {
			// ignore storage errors
		}
	}, [urlSalonId]);

	const { data: salons, isLoading, isError } = useSalons();
	const list = salons ?? [];

	const activeSalonId =
		urlSalonId ||
		(list.some((s) => s.id === storedSalonId) ? storedSalonId : "") ||
		list[0]?.id ||
		"";

	const activeSalon = list.find((s) => s.id === activeSalonId) ?? null;

	const selectSalonId = (id: string) => {
		setStoredSalonId(id);
		try {
			window.localStorage.setItem(STORAGE_KEY, id);
		} catch {
			// ignore storage errors
		}
	};

	return {
		pathname,
		salons: list,
		isLoading,
		isError,
		activeSalon,
		activeSalonId,
		urlSalonId,
		selectSalonId,
	};
}
