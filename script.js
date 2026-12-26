const patients = [
  { name: "Alya Rahmawati", id: "PSN-2024-084", gender: "Perempuan", visit: "Hari ini, 09:30", status: "Menunggu", initials: "AR", tone: "avatar-a" },
  { name: "Budi Santoso", id: "PSN-2024-083", gender: "Laki-laki", visit: "Hari ini, 09:15", status: "Selesai", initials: "BS", tone: "avatar-b" },
  { name: "Citra Maharani", id: "PSN-2024-082", gender: "Perempuan", visit: "Hari ini, 08:45", status: "Selesai", initials: "CM", tone: "avatar-c" },
  { name: "Dimas Pratama", id: "PSN-2024-081", gender: "Laki-laki", visit: "Kemarin, 16:20", status: "Selesai", initials: "DP", tone: "avatar-d" },
  { name: "Eka Wulandari", id: "PSN-2024-080", gender: "Perempuan", visit: "Kemarin, 15:10", status: "Selesai", initials: "EW", tone: "avatar-e" },
];

const namaDokter = "Nurul Ilmiah, S.Tr.MIK";
const daftarDokter = [
  "drg. Nurul Ilmiah, Sp. KG",
  "drg. Sri Maya Bessoran, Sp. BMMF",
  "dr. Mirna, Sp.M",
  "dr. Nadila Putri M, Sp.M",
  "dr. Nuraini Badawi, Sp.PD",
  "dr.Nurul Ummy, Sp.PD",
];
const patientDoctorSelect = document.querySelector("#patientDoctor");
daftarDokter.forEach((nama) => {
  const option = document.createElement("option");
  option.value = nama;
  option.textContent = nama;
  patientDoctorSelect.append(option);
});
const tableBody = document.querySelector("#patientTableBody");
const searchInput = document.querySelector("#patientSearch");
const emptyState = document.querySelector("#emptyState");
const resultCount = document.querySelector("#patientResultCount");
const patientForm = document.querySelector("#patientForm");
const toast = document.querySelector("#toast");
let toastTimer;
let registeredPatientCount = 1284;
let visibleRegistryCount = 8;

function createPatientRow(patient) {
  const row = document.createElement("tr");
  const nameCell = document.createElement("td");
  const patientInfo = document.createElement("div");
  const avatar = document.createElement("span");
  const name = document.createElement("span");
  const idCell = document.createElement("td");
  const genderCell = document.createElement("td");
  const visitCell = document.createElement("td");
  const statusCell = document.createElement("td");
  const actionCell = document.createElement("td");
  const status = document.createElement("span");
  const removeButton = document.createElement("button");

  patientInfo.className = "patient-cell";
  avatar.className = `avatar ${patient.tone || "avatar-c"}`;
  avatar.textContent = patient.initials;
  name.textContent = patient.name;
  patientInfo.append(avatar, name);
  nameCell.append(patientInfo);

  idCell.className = "patient-id";
  idCell.textContent = patient.id;
  genderCell.textContent = patient.gender;
  visitCell.textContent = patient.visit;

  status.className = `status ${patient.status === "Menunggu" ? "status-waiting" : "status-active"}`;
  status.textContent = patient.status;
  statusCell.append(status);

  removeButton.className = "row-menu";
  removeButton.type = "button";
  removeButton.dataset.patientId = patient.id;
  removeButton.setAttribute("aria-label", `Hapus ${patient.name} dari daftar`);
  removeButton.textContent = "···";
  actionCell.append(removeButton);

  row.append(nameCell, idCell, genderCell, visitCell, statusCell, actionCell);
  return row;
}

function renderPatients(query = "") {
  const normalizedQuery = query.trim().toLocaleLowerCase("id");
  const filteredPatients = patients.filter((patient) =>
    `${patient.name} ${patient.id}`.toLocaleLowerCase("id").includes(normalizedQuery),
  );

  tableBody.replaceChildren(...filteredPatients.map(createPatientRow));
  emptyState.hidden = filteredPatients.length > 0;
  resultCount.textContent = normalizedQuery
    ? `Menampilkan ${filteredPatients.length} hasil`
    : `Menampilkan ${filteredPatients.length} dari ${visibleRegistryCount} pasien`;
  document.querySelector("#navPatientCount").textContent = String(visibleRegistryCount).padStart(2, "0");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3000);
}

searchInput.addEventListener("input", (event) => renderPatients(event.target.value));

patientForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!patientForm.reportValidity()) return;

  const formData = new FormData(patientForm);
  const name = String(formData.get("name")).trim();
  const nextNumber = 85 + patients.length - 5;
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase("id"))
    .join("");

  patients.unshift({
    name,
    id: `PSN-2024-${String(nextNumber).padStart(3, "0")}`,
    gender: String(formData.get("gender")),
    visit: "Hari ini, baru",
    status: "Menunggu",
    initials,
    tone: "avatar-c",
    doctor: String(formData.get("doctor")).trim(),
  });
  registeredPatientCount += 1;
  visibleRegistryCount += 1;
  document.querySelector("#totalPatients").textContent = registeredPatientCount.toLocaleString("id-ID");

  renderPatients(searchInput.value);
  patientForm.reset();
  showToast(`${name} berhasil didaftarkan. Dokter: ${String(formData.get("doctor")).trim()}.`);
  document.querySelector("#patients").scrollIntoView({ behavior: "smooth", block: "start" });
});

tableBody.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-patient-id]");
  if (!removeButton) return;
  const patientIndex = patients.findIndex((patient) => patient.id === removeButton.dataset.patientId);
  if (patientIndex === -1) return;
  const [removedPatient] = patients.splice(patientIndex, 1);
  registeredPatientCount -= 1;
  visibleRegistryCount -= 1;
  document.querySelector("#totalPatients").textContent = registeredPatientCount.toLocaleString("id-ID");
  renderPatients(searchInput.value);
  showToast(`${removedPatient.name} dihapus dari daftar.`);
});

document.querySelector("#viewAllButton").addEventListener("click", () => {
  showToast("Semua data pasien ditampilkan pada daftar ini.");
});

document.querySelector("#filterButton").addEventListener("click", () => {
  showToast("Filter status: semua pasien.");
});

const sidebar = document.querySelector("#sidebar");
const mobileMenu = document.querySelector("#mobileMenu");
mobileMenu.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  mobileMenu.setAttribute("aria-expanded", String(isOpen));
  mobileMenu.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
});

sidebar.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    sidebar.classList.remove("open");
    mobileMenu.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-label", "Buka menu");
  }
});

const currentDate = new Date();
document.querySelector("#todayDate").textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(currentDate);
document.querySelector("#welcomeDate").textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(currentDate).toLocaleUpperCase("id");
document.querySelector("#doctorGreetingName").textContent = namaDokter;
document.querySelector("#doctorProfileName").textContent = namaDokter;

renderPatients();
