
// admin.js
document.addEventListener("DOMContentLoaded", async function () {
  const bookingList = document.getElementById("booking-list");
  const url = "http://localhost:8080/"; // your backend GET route

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch bookings");

    const bookings = await response.json();

    // Clear the table first (optional)
    bookingList.innerHTML = "";

    bookings.forEach((booking, index) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${booking.full_name}</td>
        <td>${booking.email}</td>
        <td>${booking.phone_number || "-"}</td>
        <td>${new Date(booking.check_in_date).toLocaleDateString()}</td>
        <td>${new Date(booking.check_out_date).toLocaleDateString()}</td>
        <td>${booking.number_of_guests}</td>
        <td>${booking.room_type}</td>
        <td>
          ${booking.non_smoking ? "Non-smoking" : ""} 
          ${booking.late_checkout ? "Late checkout" : ""}
        </td>
      `;

      bookingList.appendChild(tr);
    });

  } catch (err) {
    console.error("Error loading bookings:", err);
    bookingList.innerHTML = `<tr><td colspan="9">Failed to load bookings.</td></tr>`;
  }
});
