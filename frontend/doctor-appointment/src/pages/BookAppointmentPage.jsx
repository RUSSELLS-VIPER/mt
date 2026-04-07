import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import client from "../api/client";

const BookAppointmentPage = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const doctorQuery = useQuery({
    queryKey: ["doctor", doctorId],
    queryFn: async () => {
      const response = await client.get("/doctors");
      return response.data.find((doctor) => doctor._id === doctorId);
    }
  });

  const bookMutation = useMutation({
    mutationFn: async () => {
      const response = await client.post("/appointments", { doctorId, date, time });
      return response.data;
    },
    onSuccess: () => {
      setMessage("Appointment booked successfully.");
      setError("");
      setTimeout(() => navigate("/my-appointments"), 700);
    },
    onError: (err) => {
      setMessage("");
      setError(err.response?.data?.message || "Booking failed.");
    }
  });

  const selectedDateSlots =
    doctorQuery.data?.availableSlots.filter((slot) => (!date ? true : slot.date === date)) || [];

  return (
    <section className="card form-card">
      <h1 className="page-title">Book Appointment</h1>
      {!doctorQuery.data ? <p>Loading doctor...</p> : null}
      {doctorQuery.data ? (
        <>
          <p>{doctorQuery.data.name}</p>
          <p>{doctorQuery.data.specialization}</p>
          <label className="inline">
            Date
            <select value={date} onChange={(e) => setDate(e.target.value)} required>
              <option value="">Select date</option>
              {[...new Set(doctorQuery.data.availableSlots.map((slot) => slot.date))].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label className="inline">
            Time
            <select value={time} onChange={(e) => setTime(e.target.value)} disabled={!date} required>
              <option value="">Select slot</option>
              {selectedDateSlots.map((slot) => (
                <option key={`${slot.date}-${slot.time}`} value={slot.time}>
                  {slot.time}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => bookMutation.mutate()} disabled={!date || !time || bookMutation.isPending}>
            {bookMutation.isPending ? "Booking..." : "Submit"}
          </button>
        </>
      ) : null}
      {message ? <p className="success">{message}</p> : null}
      {error ? <p className="error">{error}</p> : null}
    </section>
  );
};

export default BookAppointmentPage;
