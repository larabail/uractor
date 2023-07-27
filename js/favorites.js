const api_key_actor = "?api_key=***REMOVED***"
const link = "https://api.themoviedb.org/3/movie/"
const link2 = "https://api.themoviedb.org/3/tv/"

fav_movies = []
favs = []

function seeMovie(id) {
    const api_key_actor = "?api_key=***REMOVED***"
    const link = "https://api.themoviedb.org/3/movie/"
    response = fetch(link + id + api_key_actor).then((response) => response.json())
        .then((data) => {
            sessionStorage.movie = JSON.stringify(data);
            window.open('movies_result.html', "_self");
        });
}

function seeTV(id) {
    response = fetch(link2 + id + api_key_actor).then((response) => response.json())
        .then((data) => {
            sessionStorage.movie = JSON.stringify(data);
            window.open('tvshow_results.html', "_self");
        });
}


const actorsList = document.getElementById("movies_div");
const pagination = document.getElementById("pagination");
const actorsPerPage = 100;
let currentPage = 1;

function displayMovies(page) {
    actorsList.innerHTML = "";
    const start = (page - 1) * actorsPerPage;
    const end = start + actorsPerPage;
    const pageActors = favs.slice(start, end);
    pageActors.forEach(actor => {
        response = fetch(actor[2]).then((response) => response.json())
            .then((data) => {
                if (data['poster_path'] != null) {
                    photo = img + data['poster_path']
                } else {
                    photo = "src/question_mark.png"
                }
                if (Object.keys(data).includes("last_air_date")) {
                    type = "TVShow"
                } else {
                    type = "Movie"
                }
                id = data['id']
                if (type == "Movie") {
                    html = `<a onClick="seeMovie(${id})"><img class="aimg" src="${photo}"/></a>`;
                } else {
                    html = `<a onClick="seeTV(${id})"><img class="aimg" src="${photo}"/></a>`
                }
                actorsList.innerHTML += html
            });
    });
}

function displayPagination() {
    const totalPages = Math.ceil(favs.length / actorsPerPage);
    pagination.innerHTML = "Pages: ";
    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement("span");
        pageBtn.innerText = i;
        pageBtn.classList.add("pagination-btn");
        if (i === currentPage) {
            pageBtn.classList.add("active");
        }
        pageBtn.addEventListener("click", () => {
            currentPage = i;
            displayMovies(currentPage);
            displayPagination();
        });
        pagination.appendChild(pageBtn);
    }
}

function lookForMovies(movie_ids) {
    i = 0;
    for (movie in movie_ids) {
        if (movie_ids[movie][0] == "Movie") {
            complete_search_link = link + movie_ids[movie][1] + api_key_actor
        } else {
            complete_search_link = link2 + movie_ids[movie][1] + api_key_actor
        }
        item_to_add = [movie_ids[movie][0], movie_ids[movie][1], complete_search_link]
        const containsSubArray = favs.some(item => item.toString() === item_to_add.toString());
        if (!containsSubArray) { favs.push(item_to_add) }
        i++
        if (i == movie_ids.length - 1) {
            setTimeout(function () {
                displayMovies(currentPage);
                displayPagination();
            }, 500);
        }
    }
}

const img = 'https://image.tmdb.org/t/p/w500/'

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
html = `<div id="all_actors">`
db.collection(uid).get().then(snapshot => {
    data3 = snapshot.docs;
    data3.forEach(doc => {
        if (doc.id == "Favorites") {
            movies_ids = doc.data()["Movies"]
            movies_ids = movies_ids.reverse()
            for (item in movies_ids) {
                movies_ids[item] = ["Movie", movies_ids[item]]
                if (!fav_movies.includes(movies_ids[item])) { fav_movies.push(movies_ids[item]) }
            }
            tvshows_ids = doc.data()['TVShows']
            tvshows_ids = tvshows_ids.reverse()
            for (item2 in tvshows_ids) {
                tvshows_ids[item2] = ["TVShow", tvshows_ids[item2]]
                if (!fav_movies.includes(tvshows_ids[item2])) { fav_movies.push(tvshows_ids[item2]) }
            }
            lookForMovies(fav_movies)
        }
    });
});