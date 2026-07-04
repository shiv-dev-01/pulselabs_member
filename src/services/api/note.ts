import { api } from "./config";

export interface NoteResponse {
  status: boolean;
  data: {
    id: number;
    note: string | null;
  };
}

export const getNote = async (id: number = 1): Promise<NoteResponse> => {
  const response = await api.get<NoteResponse>(`/note/${id}`);
  return response.data;
};
