

const goalForm = document.getElementById("goalForm");
const presetButt = document.querySelectorAll("#dayPresets button")

let goals = JSON.parse(localStorage.getItem("goals")) || []; //if nothing is saved nothing brekas
let displayedDate = new Date();
 
const goalColors = [
    "#b8edfa",
    "#bff2df",
    "#c9f0c5",
    "#d4e5ff",
    "#caffe5" 
]

presetButt.forEach(function (button) {
    button.addEventListener("click", function () {
        const preset = button.dataset.days;
        const selectedDays = {
            weekdays: [1,2,3,4,5],
            weekends: [0,6],
            everyday: [0,1,2,3,4,5,6]
        };

        const checkboxes = document.querySelectorAll("#days input");
        checkboxes.forEach(function (checkbox) {
            checkbox.checked = selectedDays[preset].includes(Number(checkbox.value));
        });
    });
});

goalForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("goalName").value;
    const totalHours = Number(document.getElementById("totalHours").value);
    const sessionLength = Number(document.getElementById("sessionLength").value);
    const startDate = document.getElementById("startDate").value;

    const selectedDays = document.querySelectorAll("#days input:checked");
    const workingDays = [];

    selectedDays.forEach(function(day) {
        workingDays.push(Number(day.value));
    });

    if (workingDays.length === 0) {
        alert("Please select at least one working day.");
        return;
    }

    const newGoal = {
        name: name,
        totalHours: totalHours,
        sessionLength: sessionLength,
        startDate: startDate,
        workingDays: workingDays,
        color: goalColors[goals.length % goalColors.length]
    };

    newGoal.schedule = generateSchedule(newGoal);
    goals.push(newGoal);
    saveGoals();
    displayGoals();
    displayCalendar();
    goalForm.reset();


});

function displayGoals() {
    const goalsContainer = document.getElementById("goalsContainer");
    goalsContainer.innerHTML = "";
    goals.forEach(function (goal, index) {
       const goalCard = document.createElement("div") 

        goalCard.innerHTML = `
            <h3>${goal.name}</h3>
            <p>Total hours: ${goal.totalHours}</p>
            <p>Session length: ${goal.sessionLength} minutes</p>
            <p>Start date: ${goal.startDate}</p>
        `;

        goalCard.classList.add("goalCard");
        goalCard.style.backgroundColor = goal.color;

        const deleteButt = document.createElement("button");
        deleteButt.textContent = "💥 Delete";
        deleteButt.addEventListener("click", function() {
            goals.splice(index,1);
            saveGoals();
            displayGoals();
            displayCalendar();
        });
        goalCard.appendChild(deleteButt);
        goalsContainer.appendChild(goalCard);
    })
}

function generateSchedule(goal) {
    const schedule = [];

    const totalSessions = Math.ceil(
        (goal.totalHours*60)/goal.sessionLength
    );

    let currentDate = new Date(goal.startDate + "T12:00:00")

    while (schedule.length < totalSessions) {
        const day = currentDate.getDay();
        if(goal.workingDays.includes(day)) {
            schedule.push({
                date: currentDate.getFullYear() + "-" +
                    String(currentDate.getMonth() + 1).padStart(2, "0") + "-" +
                    String(currentDate.getDate()).padStart(2, "0"),
                duration: goal.sessionLength
            });
        }
        currentDate.setDate(currentDate.getDate() + 1);
    }
    return schedule;
}

function  displayCalendar() {
    const calendar = document.getElementById("calendar");
    calendar.innerHTML = "";

    const today = new Date();
    const year = displayedDate.getFullYear();
    const month = displayedDate.getMonth();

    const monthName = document.getElementById("monthName");
    monthName.textContent = displayedDate.toLocaleDateString("en-CA", { // makes date readable
        month: "long",
        year: "numeric",
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

    weekdays.forEach(function (day) {
        const heading = document.createElement("div");
        heading. textContent = day;
        heading.classList.add("calendarDayHeading");
        calendar.appendChild(heading);
    });

    for (let i = 0; i < firstDay; i++) {
        const emptyCell = document.createElement("div");
        emptyCell.classList.add("calendarDay","emptyDay")
        calendar.appendChild(emptyCell);
    }

    for(let day = 1; day <= daysInMonth; day++) {
        const dayCell = document.createElement("div");
        dayCell.classList.add("calendarDay");

        const date = document.createElement("p");
        date.textContent = day;

        dayCell.appendChild(date);
        
        const currentDate = new Date(year,month,day);
        const dateString = currentDate.getFullYear() + "-" +
            String(currentDate.getMonth() + 1).padStart(2, "0") + "-" +
            String(currentDate.getDate()).padStart(2, "0");

        if(day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            dayCell.classList.add("today");
        }

        goals.forEach(function(goal){
            goal.schedule.forEach(function(session) {
                if(session.date === dateString) {
                    const sessionText = document.createElement("p");
                    sessionText.textContent = goal.name + " (" + session.duration + "min)";

                    sessionText.style.backgroundColor = goal.color;
                    sessionText.style.padding = "5px"
                    sessionText.style.borderRadius = "5px"

                    dayCell.appendChild(sessionText);
                }
            });
        });
        calendar.appendChild(dayCell);
    }
}

document.getElementById("prevMonth").addEventListener("click", function() {
    displayedDate.setMonth(displayedDate.getMonth() - 1);
    displayCalendar();
});

document.getElementById("nextMonth").addEventListener("click", function() {
    displayedDate.setMonth(displayedDate.getMonth()+1);
    displayCalendar();
});

function saveGoals () {
    localStorage.setItem("goals",JSON.stringify(goals))
}

//calander and goals show up when website is opne
displayGoals();
displayCalendar();