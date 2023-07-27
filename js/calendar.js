const SEARCH_MOVIE_BY_NAME_LINK = 'https://api.themoviedb.org/3/search/movie?api_key=***REMOVED***&query='
const SEARCH_TV_SHOW_BY_NAME_LINK = 'https://api.themoviedb.org/3/search/tv?api_key=***REMOVED***&query='
const API_KEY_LINK = "?api_key=***REMOVED***"
const SEARCH_MOVIE_LINK = "https://api.themoviedb.org/3/movie/"
const SEARCH_TV_SHOW_LINK = "https://api.themoviedb.org/3/tv/"
const LOW_RESS_IMG_LINK = 'https://image.tmdb.org/t/p/w500/'
const ORIGINAL_IMG_LINK = 'https://image.tmdb.org/t/p/original'
const today = new Date();

uid = sessionStorage.userID;
var config = {
    apiKey: "***REMOVED***",
    authDomain: "actordb-cf981.firebaseapp.com",
    projectId: "actordb-cf981",
    databaseURL: "https://actordb-cf981.firebaseio.com",
    appId: "1:805906181872:web:8e901fcfe70720ec0d9c35",
};

firebase.initializeApp(config);
const db = firebase.firestore();
db.settings({ timestampsInSnapshots: true });
movies_watched = []
watched_tvshows = []

// Define the events dictionary
let events = {};
db.collection(uid).get().then(snapshot => {
    data3 = snapshot.docs;
    data3.forEach(doc => {
        if (doc.id == "Calendar") {
            for (item in doc.data()) {
                events[item] = doc.data()[item]
            }
            load();
        }
    });
});

function addEventCancel() {
    let reviewPopUp = document.getElementById('review-popup2');
    reviewPopUp.style.visibility = "hidden"
}

function addEventSubmit() {
    let reviewPopUp = document.getElementById('review-popup2');
    reviewPopUp.style.visibility = "hidden"
    const date = document.getElementById('date').value;
    id = sessionStorage.list_backdrop;
    name = sessionStorage.list_backdrop_name
    response = fetch(SEARCH_MOVIE_LINK + id + '-' + name.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "+") + API_KEY_LINK).then((response) => response.json())
        .then((data) => {
            title = (data['title'])
            db.collection(uid).get().then(snapshot => {
                data3 = snapshot.docs;
                data3.forEach(doc => {
                    if (doc.id == "Calendar") {
                        events = (doc.data());
                        addtoCalendar(id, title, date);
                    }
                });
            });
            alert("Added")
        });
}

function addtoCalendar(id, title, today) {
    const myObject = {};
    myObject[today] = firebase.firestore.FieldValue.arrayUnion({ 'id': id, 'title': title });
    var userDoc = db.collection(uid).doc("Calendar");
    userDoc.update(myObject)
}

function searchMovies2() {
    var id = document.getElementById("backdrop2").value;
    name = id.replace(" ", "+")
    response = fetch(SEARCH_MOVIE_BY_NAME_LINK + name).then((response) => response.json())
        .then((data) => {
            load_profile2(data, "movie")
        });
}

function load_profile2(data) {
    var profile_photo = "";
    const actors = document.getElementById('actors2');
    actors.innerHTML = '';
    for (movie in data.results) {
        if (data.results[movie]['poster_path'] == null) {
            profile_photo = "src/question_mark.png";
        } else {
            profile_photo = ORIGINAL_IMG_LINK + data.results[movie]['poster_path'];
        }
        div = document.createElement("div");
        div.style.height = "175px";
        div.style.width = "min-content"
        div.style.position = "relative"
        div.style.padding = "10px"
        div.style.float = "left"
        div.className = "movie_found"
        div.setAttribute("id", data.results[movie]['id'])
        div.innerHTML = `<a onclick="load_movie2(${data.results[movie]['id']}, '${data.results[movie]["title"].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "+")}')"><img id="profile-pic" 
            src="${profile_photo}" class="img1" /></a><a><h3 style="margin:0px" class = "menu-item">
            ${data.results[movie]['title']}</h3></a>`;
        actors.appendChild(div);
    }

}

function load_movie2(id, title) {
    sessionStorage.list_backdrop = id;
    sessionStorage.list_backdrop_name = title
    movies_found = document.getElementsByClassName("movie_found");
    for (movie in movies_found) {
        if (movies_found[movie].id == id) {
            movies_found[movie].style.border = "solid white"
        }
    }
}


function addEvent() {
    let reviewPopUp = document.getElementById('review-popup2');
    reviewPopUp.style.visibility = "visible"
}

const monthYearElement = document.getElementById('month-year');
const daysElement = document.querySelector('.days');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
prevBtn.addEventListener('click', showPrevMonth);
nextBtn.addEventListener('click', showNextMonth);


// Get the month and year of the current date
let currentMonth = today.getMonth();
let currentYear = today.getFullYear();

function load() {
    displayMonth(currentMonth, currentYear);
}

// Function to display the month
function displayMonth(month, year) {
    // Set the month and year in the header
    monthYearElement.innerText = `${getMonthName(month)} ${year}`;

    // Clear the days element
    daysElement.innerHTML = '';

    // Get the number of days in the month
    const numDays = getNumDaysInMonth(month, year);

    // Get the day of the week for the first day of the month
    const firstDayOfWeek = new Date(year, month, 1).getDay();


    // Loop through each day in the month
    for (let day = 1; day <= numDays; day++) {
        // Add empty divs for days before the first day of the month
        if (day === 1) {
            for (let i = 0; i < firstDayOfWeek; i++) {
                const emptyDayElement = document.createElement('div');
                emptyDayElement.classList.add('empty');
                daysElement.appendChild(emptyDayElement);
            }
        }


        const date = new Date(year, month, day);
        const dayOfWeek = date.getDay();

        // Create a div for the day
        const dayElement = document.createElement('div');
        dayElement.innerText = `${day}`;


        // Check if the day has an event
        const event = events[formatDate(date)];
        if (event) {
            dayElement.classList.add('event');
            dayElement.title = event;
            for (ev in event) {
                dayElement.innerHTML += `</br>${parseInt(ev) + 1}. ${event[ev]['title']}`;
            }
            dayElement.addEventListener('click', function () {
                const movies = document.getElementById('movies');
                movies.innerHTML = ``
                const event = events[formatDate(date)];
                const title = document.createElement('h1');
                title.textContent = "On " + formatDate(date) + " You Watched: "
                movies.append(title)
                for (item in event) {
                    const div = document.createElement('div')
                    div.className = "movies"
                    const poster = document.createElement('img')
                    id = event[item]['id']
                    response = fetch(SEARCH_MOVIE_LINK + id + API_KEY_LINK).then((response) => response.json())
                        .then((data) => {
                            poster.src = LOW_RESS_IMG_LINK + data['poster_path'] + API_KEY_LINK
                            poster.className = 'aimg'
                            div.appendChild(poster)
                            div.addEventListener("click", function () {
                                sessionStorage.movie = JSON.stringify(data);
                                window.open('movies_result.html', "_self");
                            })
                            movies.appendChild(div)
                        });
                }
            })
        }

        // Add the day to the days element
        daysElement.appendChild(dayElement);

        if (dayElement.offsetHeight < 125) {
            dayElement.style.height = '125px';
        }


        // Add empty divs for days after the last day of the month
        if (day === numDays) {
            for (let i = dayOfWeek; i < 6; i++) {
                const emptyDayElement = document.createElement('div');
                emptyDayElement.classList.add('empty');
                daysElement.appendChild(emptyDayElement);
            }
        }
    }
}

// Function to get the number of days in a month
function getNumDaysInMonth(month, year) {
    return new Date(year, month + 1, 0).getDate();
}

// Function to get the name of a month
function getMonthName(month) {
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[month];
}

// Function to format a date as yyyy-mm-dd
function formatDate(date) {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
}

// Function to show the previous month
function showPrevMonth() {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    displayMonth(currentMonth, currentYear);
}

// Function to show the next month
function showNextMonth() {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    displayMonth(currentMonth, currentYear);
}