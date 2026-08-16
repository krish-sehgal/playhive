import api from "./axios";

export const createGame = (data: {
  game_name: string;
  expected_players_level: string;
  schedule_datetime: string;
  venue_location: {
    type: "Point";
    coordinates: [number, number];
  };
  venue_name: string;
  max_players: number;
}) => api.post("/post/create", data);

export const getNearbyGames = (latitude: number, longitude: number, radius: number) =>
  api.get(`/post/list/nearby`, {
    params: {
      latitude,
      longitude,
      radius,
    },
  });

export const getGame = (gameId: string) => api.get(`/post/${gameId}`);

export const joinGame = (gameId: string) => api.post(`/post/${gameId}/join`);
