import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import client from "../api/client";
import { useAuth } from "../context/useAuth";

const MyAppointmentsPage = () => {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const appointmentsQuery = useQuery({
    queryKey: [isAdmin ? "all-appointments" : "my-appointments"],
    retry: false,
    queryFn: async () => {
      const endpoint = isAdmin ? "/all-appointments" : "/my-appointments";
      const response = await client.get(endpoint);
      return response.data;
    }
  });

  const cancelMutation = useMutation({
    mutationFn: async (id) => {
      await client.patch(`/appointments/${id}/cancel`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [isAdmin ? "all-appointments" : "my-appointments"] });
    }
  });

  return (
    <section className="page">
      <h1 className="page-title">{isAdmin ? "Manage Appointments" : "My Appointments"}</h1>
      {appointmentsQuery.isLoading ? <p>Loading appointments...</p> : null}
      {appointmentsQuery.isError ? <p className="error">Failed to load appointments.</p> : null}
      <div className="grid">
        {(appointmentsQuery.data || []).map((item) => (
          <article className="card" key={item._id}>
            {isAdmin ? <p>User: {item.userId?.name || "N/A"} ({item.userId?.email || "N/A"})</p> : null}
            <h2>{item.doctorId?.name}</h2>
            <p>{item.doctorId?.specialization}</p>
            <p>
              {item.date} at {item.time}
            </p>
            <p className={item.status === "booked" ? "success" : "muted"}>{item.status}</p>
            {item.status === "booked" ? (
              <button type="button" onClick={() => cancelMutation.mutate(item._id)}>
                {isAdmin ? "Cancel (Admin)" : "Cancel"}
              </button>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
};

export default MyAppointmentsPage;
