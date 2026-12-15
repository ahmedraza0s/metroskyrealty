/**
 * Gallery content, from the renders supplied by the client. Captions follow the
 * supplied names. Order: architecture, then gathering, play, fitness and pool.
 */
import type { GalleryItem } from "@/types/content";
import clubhouse from "@/media/gallery/clubhouse.png";
import gentsGym from "@/media/gallery/gents-gym.png";
import indoorGames from "@/media/gallery/indoor game.png";
import tableTennis from "@/media/gallery/indoor-game.png";
import indoorPlay from "@/media/gallery/indoor-play.png";
import ladiesGym from "@/media/gallery/ladies-gym.png";
import gym from "@/media/gallery/Modern Gym with Blue-Lit Motivation Wall.png";
import multipurpose from "@/media/gallery/multipurpose.png";
import eventHall from "@/media/gallery/party-lawn.png";
import towers from "@/media/gallery/Sunset Modern Apartment Complex.png";
import swimmingPool from "@/media/gallery/swimming-pool.png";

const item = (
  id: string,
  categoryId: string,
  image: GalleryItem["image"],
  title: string,
  alt: string,
): GalleryItem => ({ id, categoryId, image, alt, caption: title });

/** In viewing order. */
export const galleryItems: readonly GalleryItem[] = [
  item("towers", "exterior", towers, "The towers",
    "The residential towers at sunset, behind a lawn and boundary planting"),
  item("clubhouse", "exterior", clubhouse, "Clubhouse",
    "Single-storey clubhouse with a curved, lit roof edge and entrance steps at dusk"),
  item("event-hall", "gatherings", eventHall, "Party Lawn",
    "Hall with arched windows and rows of white-covered chairs tied with gold sashes"),
  item("multipurpose", "gatherings", multipurpose, "Multipurpose room",
    "Room with rows of cushioned seats, a projector and a wall screen"),
  item("indoor-games", "games", indoorGames, "Indoor games",
    "Games room with carrom, table football and billiards under a timber ceiling"),
  item("table-tennis", "games", tableTennis, "Table tennis and billiards",
    "Games room with two table tennis tables beside a billiards table"),
  item("indoor-play", "games", indoorPlay, "Indoor play",
    "Games room with a pool table, table football and table tennis"),
  item("gym", "fitness", gym, "Gym",
    "Gym with treadmills by the windows, a weight rack and a blue-lit wall of posters"),
  item("gents-gym", "fitness", gentsGym, "Gents’ gym",
    "Gym with exercise bikes, a dumbbell rack and purple ceiling lighting"),
  item("ladies-gym", "fitness", ladiesGym, "Ladies’ gym",
    "Gym with yoga mats, exercise balls, treadmills and mirrored walls"),
  item("swimming-pool", "fitness", swimmingPool, "Swimming pool",
    "Indoor swimming pool with a wooden deck, planted wall panels and lanterns"),
];
