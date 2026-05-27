let toggle = document.querySelector(".toggle");
let navigation = document.querySelector(".navigation");
let main = document.querySelector(".main");
const dropdownParent = document.querySelector(".dropdown");
const dropdownBtn = document.querySelector(".dropdown-btn");

// ==========================================
// 1. Sidebar Toggle & Auto-Close Ward
// ==========================================
toggle.onclick = function () {
  navigation.classList.toggle("active");
  main.classList.toggle("active");

  // If the sidebar is CLOSED (has 'active' class), force the Ward dropdown to close
  if (navigation.classList.contains("active") && dropdownParent) {
    dropdownParent.classList.remove("active");
  }
};

// ==========================================
// 2. Ward Dropdown Toggle Logic
// ==========================================
if (dropdownBtn) {
    dropdownBtn.addEventListener("click", function(event) {
        event.preventDefault(); // Prevents jumping to the top of the page
        dropdownParent.classList.toggle("active");
    });
}

// ==========================================
// 3. Auto-Expand Sidebar & Double-Click Navigation
// ==========================================
let navLinks = document.querySelectorAll(".navigation ul li a");

navLinks.forEach(link => {
    // SINGLE CLICK: Handles Sidebar Expansion
    link.addEventListener("click", function(event) {
        let href = this.getAttribute("href");
        
        // Prevent immediate navigation on single click for real links
        if (href && href !== "#" && !this.hasAttribute("onclick")) {
            event.preventDefault();
        }

        // If sidebar is currently collapsed (has 'active' class), expand it
        if (navigation.classList.contains("active")) {
            event.preventDefault(); 
            navigation.classList.remove("active");
            main.classList.remove("active");
        }
    });

    // DOUBLE CLICK: Handles actual navigation
    link.addEventListener("dblclick", function(event) {
        let href = this.getAttribute("href");
        let target = this.getAttribute("target");

        // Only navigate if it's a real link (not the Brand or Reset button)
        if (href && href !== "#" && !this.hasAttribute("onclick")) {
            if (target === "_blank") {
                window.open(href, '_blank'); // Opens Ward links in new tab
            } else {
                window.location.href = href; // Opens in same tab
            }
        }
    });
});

// ==========================================
// 4. Shared Data & Medical Table Rendering
// ==========================================
const recordForm = document.getElementById("recordForm");
const recordTableBody = document.getElementById("recordTableBody");

// Default Ward Data (Used if nothing is in local storage yet)
let defaultSlots = [
    { id: 1, ward: "General", patient: { name: "John Doe", age: 45, condition: "Type 2 Diabetes, Hypertension management", status: "stable" } },
    { id: 2, ward: "General", patient: { name: "Jane Smith", age: 29, condition: "Post-op recovery from appendectomy", status: "recovering" } },
    { id: 3, ward: "ICU", patient: { name: "Robert Wilson", age: 72, condition: "Acute respiratory distress syndrome", status: "critical" } }
];

// Aggregate data from all specific ward storage keys
function getAllWardData() {
    const wardKeys = ['ward_data_General', 'ward_data_ICU', 'ward_data_Maternity', 'ward_data_Paediatrics'];
    let allPatients = [];

    wardKeys.forEach(key => {
        const wardData = JSON.parse(localStorage.getItem(key));
        if (wardData) {
            // Filter out empty slots where patient is null
            const filledSlots = wardData.filter(slot => slot.patient !== null);
            allPatients = allPatients.concat(filledSlots);
        }
    });

    // If no data exists across any wards, return the defaults
    return allPatients.length > 0 ? allPatients : defaultSlots;
}

function renderTable() {
    const recordTableBody = document.getElementById("recordTableBody");
    if (!recordTableBody) return;
    
    recordTableBody.innerHTML = ""; // Clear existing rows
    
    const allWardSlots = getAllWardData();

    // Loop through the aggregated ward slots
    allWardSlots.forEach(slot => {
        if (slot.patient !== null) {
            const p = slot.patient;
            const newRow = document.createElement("tr");
            
            // Output the Ward name and apply alignments
            newRow.innerHTML = `
                <td style="text-align: center; font-weight: 500;">${slot.ward}</td>
                <td style="text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.name}</td>
                <td style="text-align: center;">${p.age}</td>
                <td style="text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.condition}</td>
                <td style="text-align: center;"><span class="status ${p.status}">${p.status}</span></td>
            `;
            recordTableBody.appendChild(newRow);
        }
    });
}

function resetDatabase() {
    if (confirm("Are you sure you want to delete all registered accounts and patient data?")) {
        // Clear user data
        localStorage.removeItem('medical_users');
        // Clear all ward data
        localStorage.removeItem('ward_data_General');
        localStorage.removeItem('ward_data_ICU');
        localStorage.removeItem('ward_data_Maternity');
        localStorage.removeItem('ward_data_Paediatrics');
        
        alert("Database cleared! Redirecting to login...");
        window.location.href = "/comp/login/login.html";
    }
}

// Initial render when homepage loads
renderTable();