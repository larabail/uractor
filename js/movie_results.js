data = JSON.parse(sessionStorage.movie);
const api_key_actor = "?api_key=***REMOVED***"
const credits = "/credits?api_key=***REMOVED***"
const watch_providers = "/watch/providers?api_key=***REMOVED***"
const link = "https://api.themoviedb.org/3/person/"
const link2 = "https://api.themoviedb.org/3/movie/";
const link3 = "https://api.themoviedb.org/3/tv/";
const img = 'https://image.tmdb.org/t/p/original'
const id = "/external_ids?api_key=***REMOVED***"
const genresLink = "https://api.themoviedb.org/3/genre/movie/list?api_key=***REMOVED***"
const video = "/videos?api_key=***REMOVED***"
movie_id_tmdb = data['id']
movie_id_tmdb = movie_id_tmdb.toString()
complete_link_movies = (link2 + movie_id_tmdb + '-' + data['title'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + api_key_actor);

uid = sessionStorage.userID;
movies_watched = []

var config = {
    apiKey: "***REMOVED***",
    authDomain: "actordb-cf981.firebaseapp.com",
    projectId: "actordb-cf981",
    databaseURL: "https://actordb-cf981.firebaseio.com",
    appId: "1:805906181872:web:8e901fcfe70720ec0d9c35"
};

firebase.initializeApp(config);
const db = firebase.firestore();
country = ""

db.settings({ timestampsInSnapshots: true });
my_lists = []
reviews_id = []
reviews = []
lists_already = []
db.collection("Watchlists").get().then(snapshot => {
    data3 = snapshot.docs;
    data3.forEach(doc => {
        users = doc.data()['Users'];
        for (user in users) {
            if (Object.keys(users[user]).includes(uid)) {
                user2 = users[user][uid]
                if (user2 == "Owner" || user2 == "Approved") {
                    my_lists.push([doc.data(), doc.id])
                }
            }
        }
        lists_already.push(parseInt(doc.id))
        sessionStorage.my_lists = JSON.stringify(my_lists);
    });
});
db.collection(uid).get().then(snapshot => {
    data3 = snapshot.docs;
    data3.forEach(doc => {
        if (doc.id == "Movies") {
            movies_watched = (doc.data()["Seen"]);
            sessionStorage.movies_watched2 = (doc.data()["Seen"]);
        }
        if (doc.id == "Watchlist") {
            sessionStorage.watchlist = (doc.data()["Movies"]);
        }
        elements = []
        if (doc.id == "Rewatched") {
            for (item in (doc.data())) {
                elements.push(`${item};${doc.data()[item]}`);
            }
            sessionStorage.rewatched = elements;
        }
        if (doc.id == "Favorites") {
            sessionStorage.favorites = (doc.data()["Movies"]);
        } else if (doc.id == "Country") {
            country = doc.data()['Country']
        }
        if (doc.id == "Reviews") {
            for (movie in doc.data()) {
                for (key in doc.data()[movie]) {
                    for (review_id in Object.keys(doc.data()[movie][key])) {
                        id_movie = Object.keys(doc.data()[movie][key])[review_id]
                        reviews_id.push(id_movie)
                        opinion = doc.data()[movie][key][Object.keys(doc.data()[movie][key])[review_id]]['Opinion']
                        rating = doc.data()[movie][key][Object.keys(doc.data()[movie][key])[review_id]]['Rating']
                        reviews.push(`${id_movie};${opinion};${rating};/`)
                        sessionStorage.reviews = reviews;
                        sessionStorage.reviews_id = reviews_id;
                    }

                }
            }
        }
    });
    load()
});


let cursorPosition = { x: 0, y: 0 };

document.addEventListener('mousemove', function (e) {
    cursorPosition.x = e.clientX;
    cursorPosition.y = e.clientY;
});

function favorite() {
    favs = sessionStorage.favorites.split(',')
    var userDoc = db.collection(uid).doc("Favorites");
    userDoc.update({ 'Movies': firebase.firestore.FieldValue.arrayUnion(movie_id_tmdb) })
}

function unfavorite() {
    favs = sessionStorage.favorites.split(',')
    newfavs = []
    for (movie in favs) {
        if (favs[movie] != "") {
            newfavs.push(favs[movie])
        }
    }
    const index = newfavs.indexOf(movie_id_tmdb);
    if (index > -1) {
        newfavs.splice(index, 1);
    }
    var userDoc = db.collection(uid).doc("Favorites");
    userDoc.update({ 'Movies': newfavs })
}

function bookmark() {
    watchL = sessionStorage.watchlist.split(',')
    var userDoc = db.collection(uid).doc("Watchlist");
    userDoc.update({ 'Movies': firebase.firestore.FieldValue.arrayUnion(movie_id_tmdb) })
}

function unbookmark() {
    newbookmarks = []
    watchL = sessionStorage.watchlist.split(',')
    for (movie in watchL) {
        if (watchL[movie] != "") {
            newbookmarks.push(watchL[movie])
        }
    }
    const index = newbookmarks.indexOf(movie_id_tmdb);
    if (index > -1) {
        newbookmarks.splice(index, 1);
    }
    var userDoc = db.collection(uid).doc("Watchlist");
    userDoc.update({ 'Movies': newbookmarks })
}

function handleChange(element) {
    id2 = "fav_" + element.id.split('_')[1]
    const img = document.getElementById(id2);
    if (element.checked) {
        img.src = "src/fav_after.png.svg"
        favorite()
    } else {
        img.src = "src/fav_before.png.svg"
        unfavorite()
    }
}

function handleChange2(element) {
    id2 = "watch_" + element.id.split('_')[1]
    const img = document.getElementById(id2);
    if (element.checked) {
        img.src = "src/watchlist_after.svg"
        bookmark()
    } else {
        img.src = "src/watchlist_before.svg"
        unbookmark()
    }
}

function handleChange3(element) {
    let popup = document.getElementById("popup");
    id2 = "list_" + element.id.split('_')[1]
    const img = document.getElementById(id2);
    if (element.checked) {
        img.src = "src/playlists_after.svg"
        popup.classList.add("open-popup")
        popup.style.display = 'block';

    } else {
        img.src = "src/playlists_before.svg"
        popup.classList.remove("open-popup")
    }
}

function addToList(element, listID) {
    var userDoc = db.collection("Watchlists").doc(listID.toString());
    if (element.checked) {
        userDoc.update({ "Movies": firebase.firestore.FieldValue.arrayUnion(movie_id_tmdb) })
    } else {
        db.collection("Watchlists").doc(listID.toString()).get().then(doc => {
            movies = doc.data()['Movies']
            const index = movies.indexOf(movie_id_tmdb);
            if (index > -1) {
                movies.splice(index, 1);
            }
            var userDoc = db.collection("Watchlists").doc(listID.toString());
            delete_confirm = confirm("Are you sure you want to delete this movie?");
            if (delete_confirm) {
                userDoc.update({ "Movies": movies })
            }
        });
    }

}

function divs(status_fav, status_watch, satatus_playlist) {
    options_div = document.getElementById('options')
    options_div.innerHTML = `
                    <input style="display: none;" onchange='handleChange(this);' type="checkbox" id="favlable_${movie_id_tmdb}" />
                    <label id = "lab" for="favlable_${movie_id_tmdb}"><img style="height: 50px; cursor:pointer;" id="fav_${movie_id_tmdb}" src="src/fav_${status_fav}.png.svg" /></label>
                    <input style="display: none;" onchange='handleChange2(this);' type="checkbox" id="save_${movie_id_tmdb}" />
                    <label id = "lab" for="save_${movie_id_tmdb}"><img style="height: 50px; cursor:pointer;" id="watch_${movie_id_tmdb}" src="src/watchlist_${status_watch}.svg" /></label>
                    <input style="display: none;" onchange='handleChange3(this);' type="checkbox" id="playlist_${movie_id_tmdb}" />
                    <label id = "lab" for="playlist_${movie_id_tmdb}"><img style="height: 50px; cursor:pointer;" id="list_${movie_id_tmdb}" src="src/playlists_${satatus_playlist}.svg" /></label>`
    lists = JSON.parse(sessionStorage.my_lists)
    popup_lists = document.getElementById('popup')
    for (list in lists) {
        if (lists[list][0]['Movies'].includes(movie_id_tmdb)) {
            popup_lists.innerHTML += `<input type="checkbox" onchange='addToList(this, ${lists[list][1]})'; id="playlist${lists[list][1]}" name="playlist${lists[list][1]}" value="${lists[list][1]}" checked>
                        <label for="playlist${lists[list][1]}">${lists[list][0]['Name']}</label><br>`
        } else {
            popup_lists.innerHTML += `<input type="checkbox" onchange='addToList(this, ${lists[list][1]})'; id="playlist${lists[list][1]}" name="playlist${lists[list][1]}" value="${lists[list][1]}">
                        <label for="playlist${lists[list][1]}">${lists[list][0]['Name']}</label><br>`
        }
    }
}

rating_to_add = 0;
function rating_star_function(rating) {
    rating_to_add = rating
    for (i = 1; i <= rating; i++) {
        id_name = "s" + i.toString()
        rating_star = document.getElementById(id_name);
        rating_star.style.color = "gold";
    }
    if (rating != 10) {
        for (i = rating + 1; i <= 10; i++) {
            id_name = "s" + i.toString()
            rating_star = document.getElementById(id_name);
            rating_star.style.color = "white";
        }
    }
}

function load() {
    watch = (link2 + movie_id_tmdb + '-' + data['title'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + watch_providers);
    cast = link2 + movie_id_tmdb + '-' + data['title'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + credits;
    video2 = link2 + movie_id_tmdb + '-' + data['title'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + video
    movies = []
    movies_info = []
    watched = sessionStorage.movies_watched2.split(',');
    favs = sessionStorage.favorites.split(',');
    watchL = sessionStorage.watchlist.split(',');
    response = fetch(complete_link_movies).then((response) => response.json())
        .then((data) => {
            back_drop = img + data['backdrop_path']
            if (data['poster_path'] != null) {
                cover = img + data['poster_path']
            } else {
                cover = 'src/question_mark.png'
            }

            tagline = data['tagline']
            languages_in_movie = data['spoken_languages']
            overview = data['overview']
            title = data['title']
            imdb_id = data['imdb_id']
            runtime = data['runtime']
            genres = data['genres']
            movie_genres = ""
            for (genre in genres) {
                movie_genres += genres[genre]['name']
                movie_genres += ", "
            }
            response = fetch(watch).then((response) => response.json())
                .then((data2) => {
                    try {
                        providers = (data2.results[country]['flatrate'])
                    } catch {
                        providers = []
                    }
                    provder_html = []
                    for (provider in providers) {
                        name = providers[provider]["provider_name"]
                        photo = img + providers[provider]["logo_path"]
                        providers_i_have = ["HBO Max", "Hulu", "Amazon Prime Video", "Netflix", "Disney Plus", "Peacock"]
                        provder_html.push(`<img id="provider" src="${photo}"/>`)
                    }
                    movie_genres = movie_genres.substring(0, movie_genres.length - 2)
                    overview = data['overview']
                    status = data['status']
                    let actorContainer = document.getElementById('actorContainer');
                    let actorPhoto = document.getElementById('actor_photo');
                    let movieTitle = document.getElementById('movie_title');
                    let tagline_div = document.getElementById('tagline');
                    let genres = document.getElementById('genres');
                    let overview_div = document.getElementById('overview');

                    // Now, when you have the data, you can do:
                    actorContainer.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${back_drop})`;
                    actorPhoto.src = cover;
                    movieTitle.textContent = title;
                    tagline_div.textContent = tagline;
                    genres.textContent = movie_genres;
                    overview_div.textContent = overview;
                    to_search = title.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-")

                    reviews = (sessionStorage.reviews)
                    try {
                        if (reviews.length > 0) {
                            reviews = reviews.split("/,")
                        }
                        reviews_id = (sessionStorage.reviews_id)
                        if (reviews_id.length > 0) {
                            reviews_id = reviews_id.split(",")
                        }
                        for (review in reviews) {
                            if (reviews[review].length == 0) {
                                reviews.pop(reviews[review])
                            } else {
                                reviews[review] = reviews[review].split(";")
                            }
                        }
                    } catch {
                        reviews = []
                    }
                    watched_button = document.getElementById("watch-button")
                    reviews_div = document.getElementById("review_div")

                    if (watched.includes(movie_id_tmdb.toString())) {
                        reviews_div.style.display = "block"
                        watched_button.innerHTML = `<button id="w" onClick="markUnwatched(${movie_id_tmdb})">REMOVE FROM WATCHED</button>`
                        watched_button.id = "watched"
                        reviewed = false;
                        for (review in reviews) {
                            if (reviews[review][0] == movie_id_tmdb) {
                                reviews_div.innerHTML = `<h3 style="margin-bottom: 0px">Your Review</h3></br>Opinion: ${reviews[review][1]}</br></br>Star rating: ${reviews[review][2].replace('/', '')}</br>`
                                reviewed = true;
                            }
                        }
                        if (reviewed == false) {
                            reviews_div.innerHTML = `<a onclick = "writeReview(${movie_id_tmdb})"><p style="cursor:pointer">Write a Review</p></a>`
                        }
                    } else {
                        watched_button.innerHTML = `<button id="w" onClick='markWatched(${data["id"]}, "${title.replace(/[^a-zA-Z\d\s]/g, "")}")'>MARK AS WATCHED</button>`
                        watched_button.id = "watch-button"
                        reviews_div.style.display = "none"
                    }
                    r = fetch('https://www.omdbapi.com/?i=' + imdb_id + '&apikey=768d2cf9').then((r) => r.json())
                        .then((de) => {
                            languages = '';
                            year_button = document.getElementById('year')
                            rating_button = document.getElementById('rating')
                            runtime_button = document.getElementById('runtime')
                            language_button = document.getElementById('languages')
                            year_button.innerHTML = de['Year']
                            rating_button.innerHTML = `IMDB: ${de['imdbRating']}`
                            runtime_button.innerHTML = `${runtime} minutes`

                            for (language in languages_in_movie) {
                                languages += languages_in_movie[language]['english_name'] + ', ';
                            }
                            languages = languages.substring(0, languages.length - 2)
                            language_button.innerHTML = languages
                            if (!(watchL.includes(movie_id_tmdb)) && !(favs.includes(movie_id_tmdb))) {
                                divs("before", "before", "before")
                            } else if (watchL.includes(movie_id_tmdb) && !(favs.includes(movie_id_tmdb))) {
                                divs("before", "after", "before")
                            } else if (!(watchL.includes(movie_id_tmdb)) && (favs.includes(movie_id_tmdb))) {
                                divs("after", "before", "before")
                            } else if (watchL.includes(movie_id_tmdb) && (favs.includes(movie_id_tmdb))) {
                                divs("after", "after", "before")
                            }
                            providers_div = document.getElementById('providers')
                            if (provder_html.length != 0) {
                                for (pro_html in provder_html) {
                                    providers_div.innerHTML += provder_html[pro_html];
                                }
                            } else {
                                providers_div.innerHTML += `<p id="genres">Not available anywhere at this time</p>`
                            }

                            timesSeen = 0;
                            if (watched.includes(movie_id_tmdb.toString())) {
                                timesSeen = 1;
                            }
                            rewatched = sessionStorage.rewatched.split(',');
                            for (element in sessionStorage.rewatched.split(',')) {
                                if (movie_id_tmdb == rewatched[element].split(';')[0]) {
                                    rewatchedData = (rewatched[element].split(';'))
                                    timesSeen = parseInt(rewatchedData[1])
                                }
                            }
                            times_seen_div = document.getElementById('times_seen')
                            times_seen_div.innerHTML = `<p id="genres">Times Seen</p><input style="padding:10px; border-radius:20px; background-color: rgba(0, 0, 0, 1); color:white; text-align:center; font-size:15px" type="number" id="myNumber" min="0" value=${timesSeen} onchange="incrementWatched(this, ${movie_id_tmdb.toString()})"></div>`
                            response = fetch(cast).then((response) => response.json())
                                .then((data3) => {

                                    cast = data3['cast']
                                    crew = data3['crew']
                                    i = 0
                                    cast_div = document.getElementById('cast_and_crew')
                                    directors = [];
                                    for (person in crew) {
                                        if (crew[person]["job"] == "Director") {
                                            directors.push(crew[person])
                                        }
                                    }
                                    for (director in directors) {
                                        name = directors[director]['name']
                                        character = directors[director]['job']
                                        if (directors[director]['profile_path'] != null) {
                                            photo = img + directors[director]['profile_path']
                                        } else {
                                            photo = "src/question_mark.png"
                                        }

                                        cast_div.innerHTML = `<div id="cast" style="width: 20%; text-align:left; float:left; padding-right:5px; padding-left:150px"><h1 id="actor_name">Director(s):</h1><div class="row"><div class="column" style="width:30%"><a onClick="loadDirector('${directors[director]['id']}', '${name.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace("'", "").replace(" ", "-")}')"><img src="${photo}" class="cast_photo"/></a><p id="cast_name">${name}</p><p id="cast_character">${character}</p></div></div>`
                                    }
                                    tempHtml = `<div id="cast" style="width: 80%; text-align:left; padding-right:150px"><h1 id="actor_name">Main Cast:</h1>`
                                    tempHtml += `<div class="row">`;
                                    for (actor in cast) {
                                        if (i <= 5) {
                                            name = cast[actor]['name']
                                            character = cast[actor]['character']
                                            if (cast[actor]['profile_path'] != null) {
                                                photo = img + cast[actor]['profile_path']
                                            } else {
                                                photo = "src/question_mark.png"
                                            }

                                            tempHtml += `<div class="column" style="width: 9%;""><a onClick="loadActor('${cast[actor]['id']}', '${name.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace("'", "").replace(" ", "-")}')"><img src="${photo}" class="cast_photo"/></a><p id="cast_name">${name}</p><p id="cast_character">${character}</p></div>`
                                        }
                                        i++;
                                    }
                                    cast_div.innerHTML += tempHtml
                                    cast = JSON.stringify(data3['cast'])
                                    crew = JSON.stringify(data3['crew'])
                                    //html += `<div class="column" style="width: 9%;""><a onClick='seeAllCast(${cast}, ${crew})'><img src="src/add_movie.png" class="cast_photo"/></a><p id="cast_name">See All</p></div>`
                                    try {
                                        response = fetch(video2).then((response) => response.json())
                                            .then((data4) => {
                                                try {
                                                    added = false;
                                                    for (trailer in data4.results) {
                                                        if (data4.results[trailer]['site'] == "YouTube" && data4.results[trailer]['type'] == "Trailer" && added == false) {
                                                            vid = 'https://www.youtube.com/embed/' + data4.results[trailer]['key']
                                                            video_div = document.getElementById('video')
                                                            video_div.innerHTML = `<iframe width="860" height="515" src="${vid}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
                                                            added = true;
                                                        }
                                                    }
                                                    document.body.innerHTML += html
                                                } catch {
                                                    // pass
                                                }
                                            });
                                    } catch {
                                        // pass
                                    }
                                });
                        });

                });
        });
}

function incrementWatched(e, id) {
    var userDoc = db.collection(uid).doc("Rewatched");
    doc = {}
    doc[id] = parseInt(e.value)
    userDoc.update(doc);
}

function editReview(id) {
    reviews = (sessionStorage.reviews)
    newReviews = []
    try {
        if (reviews.length > 0) {
            reviews = reviews.split("/,")
        }
        reviews_id = (sessionStorage.reviews_id)
        if (reviews_id.length > 0) {
            reviews_id = reviews_id.split(",")
        }
        for (review in reviews) {
            if (reviews[review].length == 0) {
                reviews.pop(reviews[review])
            } else {
                reviews[review] = reviews[review].split(";")
            }
        }
    } catch {
        reviews = []
    }
    for (review in reviews) {
        if (reviews[review] != "" && reviews[review][0] != id) {
            newReviews.push(reviews[review])
        }
    }
    var userDoc = db.collection(uid).doc("Reviews");

    userDoc.update({ 'Seen': newReviews })
    const panel = document.getElementById("slideInPanel");
    panel.style.right = "0px";
}

function writeReview(id) {
    const panel = document.getElementById("slideInPanel");
    panel.style.right = "0px";
}

function seeAllCast(cast, crew) {
    sessionStorage.cast = cast;
    sessionStorage.crew = crew;
}

function submit() {
    id_of_review = sessionStorage.review_id
    const opinion = document.getElementById('Opinion');
    const rating = document.getElementById('Rating');
    information = {}

    information[id_of_review] = { 'Opinion': opinion.value, 'Rating': rating_to_add.toString() }
    var userDoc = db.collection(uid).doc("Reviews");
    userDoc.update({ 'Seen': firebase.firestore.FieldValue.arrayUnion(information) })
    const panel = document.getElementById("slideInPanel");
    panel.style.right = "-35%";
    setTimeout(function () {
        window.location.reload();
    }, 1000);
}

function cancel() {
    const panel = document.getElementById("slideInPanel");
    panel.style.right = "-35%";
    setTimeout(function () {
        window.location.reload();
    }, 1000);
}

function markWatched(id, title) {
    var userDoc = db.collection(uid).doc("Movies");
    id = id.toString();
    userDoc.update({ 'Seen': firebase.firestore.FieldValue.arrayUnion(id.toString()) })
    sessionStorage.review_id = id.toString();
    const panel = document.getElementById("slideInPanel");
    panel.style.right = "0px";
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'America/New_York',
        timeZoneName: 'short'
    };
    const date = new Date().toLocaleString('en-US', options).split(',')[0];
    const month = date.slice(0, 2);
    const day = date.slice(3, 5);
    const year = date.slice(6, 10);
    const today = `${year}-${month}-${day}`;
    db.collection(uid).get().then(snapshot => {
        data3 = snapshot.docs;
        data3.forEach(doc => {
            if (doc.id == "Calendar") {
                events = (doc.data());
                addtoCalendar(id, title, today);
            }
        });
    });
}

function addtoCalendar(id, title, today) {
    confirmed = confirm("Did you watch this movie today?")
    if (confirmed) {
        const myObject = {};
        myObject[today] = firebase.firestore.FieldValue.arrayUnion({ 'id': id, 'title': title });
        var userDoc = db.collection(uid).doc("Calendar");
        userDoc.update(myObject)
    }
}

function markUnwatched(id) {
    confirmed = confirm("Delete from watched?");
    if (confirmed) {
        const index = movies_watched.indexOf(id.toString());
        if (index > -1) {
            movies_watched.splice(index, 1);
        }
        var userDoc = db.collection(uid).doc("Movies");
        userDoc.update({ 'Seen': movies_watched })
        setTimeout(function () {
            window.location.reload();
        }, 1000);
    } else {
        element.checked = true;
    }
}

function loadActor(id, name) {
    response = fetch(link + id + '-' + name.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + api_key_actor).then((response) => response.json())
        .then((data) => {
            sessionStorage.data = JSON.stringify(data);
            window.open('actors.html', "_self");
        });
}

function loadDirector(id, name) {
    response = fetch(link + id + name.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + api_key_actor).then((response) => response.json())
        .then((data) => {
            sessionStorage.data = JSON.stringify(data);
            window.open('director_result.html', "_self");
        });
}

