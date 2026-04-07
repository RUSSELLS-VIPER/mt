import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import client from "../api/client";

const AdminPage = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: "",
    specialization: "",
    fees: "",
    slotsText: ""
  });
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");
  const [editingDoctorId, setEditingDoctorId] = useState("");
  const [editForm, setEditForm] = useState({
    name: "",
    specialization: "",
    fees: "",
    slotsText: ""
  });
  const [manageError, setManageError] = useState("");
  const [manageSuccess, setManageSuccess] = useState("");

  const doctorsQuery = useQuery({
    queryKey: ["doctors"],
    queryFn: async () => {
      const response = await client.get("/doctors");
      return response.data;
    }
  });

  const appointmentsQuery = useQuery({
    queryKey: ["all-appointments"],
    queryFn: async () => {
      const response = await client.get("/all-appointments");
      return response.data;
    }
  });

  const stats = useMemo(() => {
    const doctors = doctorsQuery.data || [];
    const appointments = appointmentsQuery.data || [];
    const active = appointments.filter((item) => item.status === "booked").length;
    const cancelled = appointments.filter((item) => item.status === "cancelled").length;
    return {
      doctorCount: doctors.length,
      bookingCount: appointments.length,
      activeCount: active,
      cancelledCount: cancelled
    };
  }, [doctorsQuery.data, appointmentsQuery.data]);

  const hasActiveBookedAppointments = (doctorId) =>
    (appointmentsQuery.data || []).some(
      (item) => item.doctorId?._id === doctorId && item.status === "booked"
    );

  const createDoctorMutation = useMutation({
    mutationFn: async () => {
      const availableSlots = form.slotsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [date, time] = line.split(/\s+/);
          return { date, time };
        });

      const payload = {
        name: form.name.trim(),
        specialization: form.specialization.trim(),
        fees: Number(form.fees),
        availableSlots
      };

      const response = await client.post("/doctors", payload);
      return response.data;
    },
    onSuccess: () => {
      setCreateError("");
      setCreateSuccess("Doctor added successfully.");
      setForm({ name: "", specialization: "", fees: "", slotsText: "" });
      setManageError("");
      setManageSuccess("");
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
    onError: (err) => {
      setCreateSuccess("");
      setCreateError(err.response?.data?.message || "Failed to add doctor.");
    }
  });

  const updateDoctorMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      try {
        const response = await client.post(`/doctors/${id}/update`, payload);
        return response.data;
      } catch (error) {
        if (error?.response?.status !== 404) {
          throw error;
        }
        const fallback = await client.patch(`/doctors/${id}`, payload);
        return fallback.data;
      }
    },
    onSuccess: () => {
      setManageError("");
      setManageSuccess("Doctor updated successfully.");
      setEditingDoctorId("");
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
    onError: (err) => {
      setManageSuccess("");
      if (err?.response?.status === 404) {
        setManageError("Doctor update route not available on current backend process. Restart backend and retry.");
        return;
      }
      setManageError(err.response?.data?.message || "Failed to update doctor.");
    }
  });

  const deleteDoctorMutation = useMutation({
    mutationFn: async (id) => {
      try {
        await client.post(`/doctors/${id}/delete`);
      } catch (error) {
        if (error?.response?.status !== 404) {
          throw error;
        }
        await client.delete(`/doctors/${id}`);
      }
    },
    onSuccess: () => {
      setManageError("");
      setManageSuccess("Doctor deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
    onError: (err) => {
      setManageSuccess("");
      if (err?.response?.status === 404) {
        setManageError("Doctor delete route not available on current backend process. Restart backend and retry.");
        return;
      }
      if (err?.response?.status === 409) {
        setManageError("Cannot delete doctor with active booked appointments. Cancel those appointments first.");
        return;
      }
      setManageError(err.response?.data?.message || "Failed to delete doctor.");
    }
  });

  const toSlotsText = (slots = []) => slots.map((s) => `${s.date} ${s.time}`).join("\n");

  const onAddDoctor = (event) => {
    event.preventDefault();
    setCreateError("");
    setCreateSuccess("");
    createDoctorMutation.mutate();
  };

  const onEditClick = (doctor) => {
    setEditingDoctorId(doctor._id);
    setEditForm({
      name: doctor.name,
      specialization: doctor.specialization,
      fees: String(doctor.fees),
      slotsText: toSlotsText(doctor.availableSlots)
    });
    setManageError("");
    setManageSuccess("");
  };

  const onSaveEdit = (event) => {
    event.preventDefault();
    const availableSlots = editForm.slotsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [date, time] = line.split(/\s+/);
        return { date, time };
      });

    updateDoctorMutation.mutate({
      id: editingDoctorId,
      payload: {
        name: editForm.name.trim(),
        specialization: editForm.specialization.trim(),
        fees: Number(editForm.fees),
        availableSlots
      }
    });
  };

  return (
    <section className="page admin-page">
      <div className="admin-hero card">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="muted">Manage doctors, slots, and bookings from one place.</p>
        </div>
        <div className="admin-stats">
          <article className="stat-chip">
            <span>Doctors</span>
            <strong>{stats.doctorCount}</strong>
          </article>
          <article className="stat-chip">
            <span>Bookings</span>
            <strong>{stats.bookingCount}</strong>
          </article>
          <article className="stat-chip">
            <span>Active</span>
            <strong>{stats.activeCount}</strong>
          </article>
          <article className="stat-chip">
            <span>Cancelled</span>
            <strong>{stats.cancelledCount}</strong>
          </article>
        </div>
      </div>

      <div className="admin-main">
        <section className="card admin-block">
          <h2>Add Doctor</h2>
          <form className="form" onSubmit={onAddDoctor}>
            <input
              type="text"
              placeholder="Doctor name"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
            <input
              type="text"
              placeholder="Specialization"
              value={form.specialization}
              onChange={(e) => setForm((prev) => ({ ...prev, specialization: e.target.value }))}
              required
            />
            <input
              type="number"
              placeholder="Fees"
              min="0"
              value={form.fees}
              onChange={(e) => setForm((prev) => ({ ...prev, fees: e.target.value }))}
              required
            />
            <textarea
              placeholder={"Slots: one per line (YYYY-MM-DD HH:mm)"}
              rows={5}
              value={form.slotsText}
              onChange={(e) => setForm((prev) => ({ ...prev, slotsText: e.target.value }))}
            />
            <button type="submit" disabled={createDoctorMutation.isPending}>
              {createDoctorMutation.isPending ? "Adding..." : "Add Doctor"}
            </button>
          </form>
          {createSuccess ? <p className="success">{createSuccess}</p> : null}
          {createError ? <p className="error">{createError}</p> : null}
        </section>

        <section className="card admin-block">
          <h2>Manage Doctors</h2>
          {doctorsQuery.isLoading ? <p>Loading doctors...</p> : null}
          {doctorsQuery.isError ? <p className="error">Failed to load doctors.</p> : null}
          {manageSuccess ? <p className="success">{manageSuccess}</p> : null}
          {manageError ? <p className="error">{manageError}</p> : null}

          <div className="admin-doctor-list">
            {(doctorsQuery.data || []).map((doctor) => {
              const canDelete = !hasActiveBookedAppointments(doctor._id);
              return (
                <article className="card admin-doctor-card" key={doctor._id}>
                  {editingDoctorId === doctor._id ? (
                    <form className="form" onSubmit={onSaveEdit}>
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                        required
                      />
                      <input
                        type="text"
                        value={editForm.specialization}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, specialization: e.target.value }))}
                        required
                      />
                      <input
                        type="number"
                        min="0"
                        value={editForm.fees}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, fees: e.target.value }))}
                        required
                      />
                      <textarea
                        rows={4}
                        value={editForm.slotsText}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, slotsText: e.target.value }))}
                      />
                      <div className="doctor-actions">
                        <button type="submit" disabled={updateDoctorMutation.isPending}>
                          {updateDoctorMutation.isPending ? "Saving..." : "Save"}
                        </button>
                        <button type="button" onClick={() => setEditingDoctorId("")}>
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <h3>{doctor.name}</h3>
                      <p>{doctor.specialization}</p>
                      <p>Fees: Rs. {doctor.fees}</p>
                      <p>Slots: {doctor.availableSlots?.length || 0}</p>
                      <div className="doctor-actions">
                        <button type="button" onClick={() => onEditClick(doctor)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="danger-btn"
                          onClick={() => deleteDoctorMutation.mutate(doctor._id)}
                          disabled={deleteDoctorMutation.isPending || !canDelete}
                          title={canDelete ? "Delete doctor" : "Cannot delete: active booked appointments exist"}
                        >
                          Delete
                        </button>
                      </div>
                      {!canDelete ? (
                        <p className="muted">Delete disabled: this doctor has active booked appointments.</p>
                      ) : null}
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>

      <section className="card admin-block">
        <h2>All Bookings</h2>
        {appointmentsQuery.isLoading ? <p>Loading data...</p> : null}
        {appointmentsQuery.isError ? <p className="error">Admin access required or request failed.</p> : null}
        {appointmentsQuery.data ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointmentsQuery.data.map((item) => (
                  <tr key={item._id}>
                    <td>{item.userId?.name}</td>
                    <td>{item.userId?.email}</td>
                    <td>{item.doctorId?.name}</td>
                    <td>{item.date}</td>
                    <td>{item.time}</td>
                    <td>{item.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </section>
  );
};

export default AdminPage;
