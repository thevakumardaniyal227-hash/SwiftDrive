document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('booking-form');
  if (!form) return;
  const vehicle = document.getElementById('vehicle');
  const params = new URLSearchParams(window.location.search);
  const requestedVehicle = params.get('vehicle');
  if (requestedVehicle && vehicle) {
    const match = Array.from(vehicle.options).find(option => option.value.toLowerCase() === requestedVehicle.toLowerCase());
    if (match) vehicle.value = match.value;
  }
  const pickup = document.getElementById('pickup');
  const returnDate = document.getElementById('return');
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  pickup.min = localToday;
  returnDate.min = localToday;
  pickup.addEventListener('change', () => {
    returnDate.min = pickup.value || localToday;
    if (returnDate.value && pickup.value && returnDate.value < pickup.value) returnDate.value = pickup.value;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const feedback = document.getElementById('booking-feedback');
    feedback.textContent = '';
    if (!form.checkValidity()) {
      form.reportValidity();
      feedback.textContent = 'Please complete all required fields with valid information.';
      feedback.className = 'feedback error';
      return;
    }
    if (returnDate.value < pickup.value) {
      feedback.textContent = 'Return date must be the same as or later than the pickup date.';
      feedback.className = 'feedback error';
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    data.createdAt = new Date().toISOString();
    try {
      const existing = JSON.parse(localStorage.getItem('swiftdriveEnquiries') || '[]');
      existing.push(data);
      localStorage.setItem('swiftdriveEnquiries', JSON.stringify(existing));
      feedback.textContent = 'Thank you! Your demo enquiry has been saved in this browser. This is not a confirmed reservation.';
      feedback.className = 'feedback success';
      form.reset();
      returnDate.min = localToday;
    } catch (error) {
      feedback.textContent = 'Your browser could not save this enquiry. Please check browser storage settings and try again.';
      feedback.className = 'feedback error';
    }
  });
});