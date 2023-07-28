var config = {
    apiKey: "***REMOVED***",
    authDomain: "actordb-cf981.firebaseapp.com",
    projectId: "actordb-cf981",
    databaseURL: "https://actordb-cf981.firebaseio.com",
    appId: "1:805906181872:web:8e901fcfe70720ec0d9c35",
};

uid = sessionStorage.userID;

actors_with_oscars = [];
const actorsList = document.getElementById("all_actors");
const pagination = document.getElementById("pagination");
const actorsPerPage = 99;
let currentPage = 1;
firebase.initializeApp(config);
const db = firebase.firestore();
db.settings({ timestampsInSnapshots: true });
fav_directors = []
fav_actors = []
most_seen_movies = []

db.collection(uid).get().then(snapshot => {
    data3 = snapshot.docs;
    data3.forEach(doc => {
        if (doc.id == "FavActors") {
            fav_actors = (doc.data());
        } else if (doc.id == "FavDirectors") {
            fav_directors = (doc.data());
        } else if (doc.id == "Rewatched") {
            most_seen_movies = (doc.data())
        }
    });
});

setTimeout(function () {
    actrs = []
    for (item in fav_actors) {
        item = [fav_actors[item], parseInt(item)]
        actrs.push(item)
    }
    actrs.sort((a, b) => a[0] - b[0]);
    actrs.reverse()
    const link = "https://api.themoviedb.org/3/person/"
    const movie_link = "https://api.themoviedb.org/3/movie/"
    const api_key_actor = "?api_key=***REMOVED***"
    const img = 'https://image.tmdb.org/t/p/w500/'
    stats = document.getElementById('actors');
    i = 0;
    while (i < 52 && i < actrs.length) {
        complete_link_actor = (link + actrs[i][1].toString() + api_key_actor);
        response2 = fetch(complete_link_actor).then((response2) => response2.json())
            .then((data2) => {
                photo = img + data2['profile_path']
                id = data2['id']
                const actorLink = document.createElement('a');
                actorLink.addEventListener('click', function () {
                    sessionStorage.data = JSON.stringify(data2);
                    window.open('actors.html', "_self");
                })

                const image = document.createElement('img');
                image.className = "aimgList"
                image.src = photo

                actorLink.appendChild(image)

                stats.appendChild(actorLink)
                //stats += `<a onClick="seeActor(${actrs[i][1].toString()})"><img class="aimg" src="${photo}"/></a>`;
            })
        i++;
    }

    dires = []
    for (item in fav_directors) {
        item = [fav_directors[item], parseInt(item)]
        dires.push(item)
    }
    dires.sort((a, b) => a[0] - b[0]);
    dires.reverse()
    stats2 = document.getElementById('directors');
    i = 0;
    while (i < 52 && i < dires.length) {
        complete_link_actor = (link + dires[i][1].toString() + api_key_actor);
        response2 = fetch(complete_link_actor).then((response2) => response2.json())
            .then((data2) => {
                photo = img + data2['profile_path']
                id = data2['id']
                const actorLink = document.createElement('a');
                actorLink.addEventListener('click', function () {
                    sessionStorage.data = JSON.stringify(data2);
                    window.open('director_result.html', "_self");
                })

                const image = document.createElement('img');
                image.className = "aimgList"
                image.src = photo

                actorLink.appendChild(image)

                stats2.appendChild(actorLink)
                //stats += `<a onClick="seeActor(${actrs[i][1].toString()})"><img class="aimg" src="${photo}"/></a>`;
            })
        i++;
    }
    movies = []
    for (item in most_seen_movies) {
        item = [most_seen_movies[item], parseInt(item)]
        movies.push(item)
    }
    console.log(movies)
    movies.sort((a, b) => a[0] - b[0]);
    movies.reverse()
    stats3 = document.getElementById('movies');
    i = 0;
    while (i < 18 && i < movies.length) {
        complete_link_movie = (movie_link + movies[i][1].toString() + api_key_actor);
        response2 = fetch(complete_link_movie).then((response2) => response2.json())
            .then((data2) => {
                photo = img + data2['poster_path']
                id = data2['id']
                const movLink = document.createElement('a');
                movLink.addEventListener('click', function () {
                    sessionStorage.movie = JSON.stringify(data2);
                    window.open('movies_result.html', "_self");
                })

                const image = document.createElement('img');
                image.className = "aimgList"
                image.src = photo

                movLink.appendChild(image)

                stats3.appendChild(movLink)
                //stats += `<a onClick="seeActor(${actrs[i][1].toString()})"><img class="aimg" src="${photo}"/></a>`;
            })
        i++;
    }
}, 1000);