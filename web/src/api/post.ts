import api from "./axios";

export const createGame = (data: {
  game_name: string;
  expected_players_level: string;
  schedule_datetime: string;
  venue_location: {
    type: "Point";
    coordinates: [number, number];
  };
}) => api.post("/post/create", data);

export const getNearbyGames = (latitude: number, longitude: number, radius: number) =>
  api.get(`/post/list/nearby`, {
    params: {
      latitude,
      longitude,
      radius,
    },
  });

export const getGame = (id: string) => api.get(`/post/${id}`);
