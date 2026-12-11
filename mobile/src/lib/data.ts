import en from "../data/en.json";
import fr from "../data/fr.json";
import food from "../data/food.json";
import type { Lang } from "../store";

export type Destination = { id: string; name: string; prov: string; img: string; blurb: string; tag?: string; hst?: boolean; gst: number; levy: number };
export type Hotel = { id: number; name: string; dest: string; type: string; price: number; rating: number; reviews: number; img: string; cancel: boolean; badge?: string; amen: string[]; desc: string };
export type Review = { name: string; from: string; hotel: number; stars: number; date: string; text: string };
export type Guide = { tagline: string; intro: string; facts: [string, string][]; coords: [number, number]; gallery: string[]; todo: unknown[]; tips: string[] };
export type Meal = { id: string; icon: string; name: string; hours: string; days: string };
export type Dish = { meal: string; cuisine: string; e: string; n: [string, string]; d: [string, string]; p: number; diet: string[] };

type Content = { DESTINATIONS: Destination[]; HOTELS: Hotel[]; REVIEWS: Review[]; GUIDES: Record<string, Guide>; ROOM_IMGS: string[] };
const content = (lang: Lang) => (lang === "fr" ? fr : en) as unknown as Content;

export const getDestinations = (lang: Lang) => content(lang).DESTINATIONS;
export const getHotels = (lang: Lang) => content(lang).HOTELS;
export const getReviews = (lang: Lang) => content(lang).REVIEWS;
export const getGuides = (lang: Lang) => content(lang).GUIDES;
export const ROOM_IMGS = (en as unknown as Content).ROOM_IMGS;
export const MEALS = food.MEALS as Meal[];
export const CUISINES = food.CUISINES as string[];
export const MENU = food.MENU as Dish[];

export const img = (id: string, w = 900) => `https://images.unsplash.com/${id}?w=${w}&q=75&auto=format&fit=crop`;
export const EN_DESTINATIONS = (en as unknown as Content).DESTINATIONS;
