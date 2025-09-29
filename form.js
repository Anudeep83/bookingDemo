document.addEventListener("DOMContentLoaded", function () {

  const form = document.querySelector('form');

  form.onsubmit = async function (e) {
    e.preventDefault();

    const url = 'http://localhost:8080/'; 

    const data = {
        full_name: document.getElementById("full-name").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone_number: document.getElementById("phone-number").value.trim(),
        check_in_date: document.getElementById("check-in").value,
        check_out_date: document.getElementById("check-out").value,
        number_of_guests: document.getElementById("guests").value,
        room_type: document.getElementById("room-type").value,
        non_smoking: document.getElementById("non-smoking").checked,
        late_checkout: document.getElementById("late-checkout").checked
    };

    console.log("Form Submitted", data);
    
    try {
        const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      },
      console.log('is trying to talk to backend.......')
    );
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error('Backend error: ' + errorText);
      }
      else
      {
        const result = await response.json(); 
        console.log('Booking submitted successfully:', result);
        showToast("🎉 Booking Confirmed! Your stay has been booked.");
        form.reset();
      }
    } catch (err) {
      console.error('Network or response error:', err);
      //alert('Network or backend error: ' + err.message);
       //window.location.href = "thankyouPage.html";
    }
  };
});

document.getElementById("adminButton").addEventListener("click", function() {
    window.location.href = "admin.html";
});
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}



