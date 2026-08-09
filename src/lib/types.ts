export type Unit = {
  id: number;
  unit_name: string;
  status: "available" | "registered";
};

export type Registration = {
  id: number;
  registration_number: string;
  unit_id: number;
  participant_1_name: string;
  participant_1_phone: string;
  participant_2_name: string;
  participant_2_phone: string;
  registered_at: string;
  units?: { unit_name: string } | null;
};

export type BuktiPendaftaran = {
  registration_number: string;
  unit_name: string;
  participant_1_name: string;
  participant_1_phone: string;
  participant_2_name: string;
  participant_2_phone: string;
  registered_at: string;
};
