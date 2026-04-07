import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";

const DoctorsPage = () => {
  const [search, setSearch] = useState("");
  const doctorsQuery = useQuery({
    queryKey: ["doctors"],
    queryFn: async () => {
      const response = await client.get("/doctors");
      return response.data;
    }
  });

  const filteredDoctors = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return doctorsQuery.data || [];
    return (doctorsQuery.data || []).filter(
      (doctor) =>
        doctor.name.toLowerCase().includes(term) || doctor.specialization.toLowerCase().includes(term)
    );
  }, [doctorsQuery.data, search]);

  return (
    <section className="page">
      <div className="page-head">
        <h1 className="page-title">Doctors</h1>
        <input
          className="search-input"
          type="text"
          placeholder="Search by name or specialization"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {doctorsQuery.isLoading ? <p>Loading doctors...</p> : null}
      {doctorsQuery.isError ? <p className="error">Failed to load doctors.</p> : null}
      <div className="grid">
        {filteredDoctors.map((doctor) => (
          <article key={doctor._id} className="card doctor-card">
            <h2>{doctor.name}</h2>
            <p>{doctor.specialization}</p>
            <p>Fees: Rs. {doctor.fees}</p>
            <p>Slots: {doctor.availableSlots.length}</p>
            <Link to={`/book/${doctor._id}`} className="button-link">
              Book Appointment
            </Link>
          </article>
        ))}
      </div>
      {!doctorsQuery.isLoading && !doctorsQuery.isError && filteredDoctors.length === 0 ? (
        <p className="muted">No doctors match your search.</p>
      ) : null}
    </section>
  );
};

export default DoctorsPage;
