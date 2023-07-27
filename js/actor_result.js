initial_html = document.body.innerHTML;
// ***REMOVED***
data = JSON.parse(sessionStorage.data);
const api_key_actor = "?api_key=***REMOVED***"
const link = "https://api.themoviedb.org/3/person/"
const link2 = "https://api.themoviedb.org/3/movie/";
const api_key_movie = '/movie_credits?api_key=***REMOVED***'
const api_key_tv = '/tv_credits?api_key=***REMOVED***'
const img = 'https://image.tmdb.org/t/p/w500/'
const img2 = 'https://image.tmdb.org/t/p/original'
const id = "/external_ids?api_key=***REMOVED***"
const movieGenresLink = "https://api.themoviedb.org/3/genre/movie/list?api_key=***REMOVED***"
const tvGenresLink = "https://api.themoviedb.org/3/genre/tv/list?api_key=***REMOVED***"
complete_link_movies = (link + data['id'] + '-' + data['name'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(' ', '+') + api_key_movie);
complete_link_tv = (link + data['id'] + '-' + data['name'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(' ', '+') + api_key_tv)

function add_to_db() {
    actors_added = sessionStorage.actors_added
    id_actor = data['id']
    id_actor = id_actor.toString()
    if (!(actors_added.includes(id_actor))) {
        var userDoc = db.collection('Actors').doc("actors");
        userDoc.update({ 'added': firebase.firestore.FieldValue.arrayUnion(id_actor) })
    }
}

function getImdbRatings(imdb_link, movie) {
    ratings = []
    try {
        r = fetch(imdb_link).then((r) => r.json())
            .then((d) => {
                imdb_rating = d['imdbRating'];
                if (Object.keys(movies[movie]).includes('name')) {
                    movies[movie]["genres"].push("TV Show")
                    to_add = [movies[movie]['first_air_date'], movies[movie]['original_name'], movies[movie]['character'], movies[movie]['genres'], imdb_rating, movies[movie]['id'], movies[movie]['popularity'], movies[movie]['backdrop_path']]
                    already = false;
                    for (m in movies_info) {
                        if (movies_info[m][5] == to_add[5]) {
                            already = true
                        }
                    }
                    if (!(already)) {
                        movies_info.push([movies[movie]['first_air_date'], movies[movie]['original_name'], movies[movie]['character'], movies[movie]['genres'], imdb_rating, movies[movie]['id'], movies[movie]['popularity'], movies[movie]['backdrop_path']])
                    }
                } else {
                    if (!(Object.values(movies_info).includes([movies[movie]['release_date'], movies[movie]['original_title'], movies[movie]['character'], movies[movie]['genres'], imdb_rating, movies[movie]['id'], movies[movie]['popularity'], movies[movie]['backdrop_path']]))) {
                        movies_info.push([movies[movie]['release_date'], movies[movie]['original_title'], movies[movie]['character'], movies[movie]['genres'], imdb_rating, movies[movie]['id'], movies[movie]['popularity'], movies[movie]['backdrop_path']])
                    }
                }
            });
    } catch {
        // pass
    }
}

async function getImdbIds(movies) {
    for (movie in movies) {
        imdb_ids = []
        movieId = movies[movie]['id']
        if (Object.keys(movies[movie]).includes('name')) {
            link3 = ('https://api.themoviedb.org/3/tv/' + String(movieId) + '-' + movies[movie]['name'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + "/external_ids?api_key=***REMOVED***&language=en-US")
        } else {
            link3 = ('https://api.themoviedb.org/3/movie/' + String(movieId) + '-' + movies[movie]['title'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + "?api_key=***REMOVED***&language=en-US")
        }
        try {
            r2 = await fetch(link3).then((r2) => r2.json())
                .then(async (g) => {
                    imdb_id = g['imdb_id'];
                    imdb_link = 'https://www.omdbapi.com/?i=' + imdb_id + '&apikey=768d2cf9'
                    await getImdbRatings(imdb_link, movie)
                });
        } catch {
            //pass
        }
    }

    setTimeout(function () {
        loadScreen(movies_info)
        console.log(movies)
        console.log(movies_info)
    }, 2500);

}

function getGenres(movies_to_get_genres) {
    for (movie in movies_to_get_genres) {
        my_genres = []
        for (g in movies_to_get_genres[movie]["genre_ids"]) {
            if (Object.keys(genres_in_api).includes((movies_to_get_genres[movie]["genre_ids"][g]).toString())) {
                my_genres.push(genres_in_api[(movies_to_get_genres[movie]["genre_ids"][g]).toString()])
            }
        }
        movies[movie]["genres"] = my_genres
    }
    getImdbIds(movies)
}

function handleChange(element, tvShow) {
    if (element.checked) {
        sessionStorage.review_id = element.id;
        if (!tvShow) {
            var userDoc = db.collection(uid).doc("Movies");
            userDoc.update({ 'Seen': firebase.firestore.FieldValue.arrayUnion(element.id) })
        } else {
            var userDoc = db.collection(uid).doc("TVShows");
            userDoc.update({ 'Seen': firebase.firestore.FieldValue.arrayUnion(element.id) })
        }
        const panel = document.getElementById("slideInPanel");
        panel.style.right = "35%";

    } else {
        confirmed = confirm("Delete from watched?");
        if (confirmed) {
            if (!tvShow) {
                const index = movies_watched.indexOf(element.id);
                if (index > -1) {
                    movies_watched.splice(index, 1);
                }
                var userDoc = db.collection(uid).doc("Movies");
                userDoc.update({ 'Seen': movies_watched })
            } else {
                const index = watched_tvshows.indexOf(element.id);
                if (index > -1) {
                    watched_tvshows.splice(index, 1);
                }
                var userDoc = db.collection(uid).doc("TVShows");
                userDoc.update({ 'Seen': watched_tvshows })
            }
            setTimeout(function () {
                window.location.reload();
            }, 1000);
        } else {
            element.checked = true;
        }
    }
}

function loadScreen(movies) {
    add_to_db()
    oscars_html = ``;
    if (Object.keys(oscars).includes((JSON.parse(sessionStorage.data)['id']).toString())) {
        years = oscars[(JSON.parse(sessionStorage.data)['id']).toString()]['oscars']
        num_oscars = 0
        for (year in years) {
            num_oscars += years[year].length
        }
        oscar_picture = `<img id="oscar" src="src/oscar2.png"/>`;
        for (i = 0; i < num_oscars; i++) {
            oscars_html += oscar_picture;
        }
        oscars_html += ``;
    }
    load(movies, oscars_html);
}

function seeMovie(id, title) {
    const api_key_actor = "?api_key=***REMOVED***"
    const link = "https://api.themoviedb.org/3/movie/"
    title = title.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-")
    completeLink = link + id + '-' + title + api_key_actor
    response = fetch(completeLink).then((response) => response.json())
        .then((data) => {
            sessionStorage.movie = JSON.stringify(data);
            window.open('movies_result.html', "_self");
        });
}

function seeTVShow(id, title) {
    const api_key_actor = "?api_key=***REMOVED***"
    const link = "https://api.themoviedb.org/3/tv/"
    title = title.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-")
    completeLink = link + id + '-' + title + api_key_actor
    response = fetch(completeLink).then((response) => response.json())
        .then((data) => {
            sessionStorage.movie = JSON.stringify(data);
            window.open('tvshow_results.html', "_self");
        });
}

function favorite(tv_show, id3) {
    if (tv_show) {
        favs = fav_tvshows
        var userDoc = db.collection(uid).doc("Favorites");
        userDoc.update({ 'TVShows': firebase.firestore.FieldValue.arrayUnion(id3) })
    } else {
        favs = fav_movies
        var userDoc = db.collection(uid).doc("Favorites");
        userDoc.update({ 'Movies': firebase.firestore.FieldValue.arrayUnion(id3) })
    }
}

function unfavorite(tv_show, id3) {
    favs_movies = fav_movies
    favs_tvshows = fav_tvshows
    if (tv_show) {
        newfavs = []
        for (show in favs_tvshows) {
            if (favs_tvshows[show] != "") {
                newfavs.push(favs_tvshows[show])
            }
        }
        const index = newfavs.indexOf(id3);
        if (index > -1) {
            newfavs.splice(index, 1);
        }
        var userDoc = db.collection(uid).doc("Favorites");
        userDoc.update({ 'TVShows': newfavs })
    } else {
        newfavs = []
        for (movie in favs_movies) {
            if (favs_movies[movie] != "") {
                newfavs.push(favs_movies[movie])
            }
        }
        const index = newfavs.indexOf(id3);
        if (index > -1) {
            newfavs.splice(index, 1);
        }
        var userDoc = db.collection(uid).doc("Favorites");
        userDoc.update({ 'Movies': newfavs })
    }

}

function bookmark(tv_show, id3) {
    if (tv_show) {
        watchL = watched_tvshows
        var userDoc = db.collection(uid).doc("Watchlist");
        userDoc.update({ 'TVShows': firebase.firestore.FieldValue.arrayUnion(id3) })
    } else {
        watchL = watchl_movies
        var userDoc = db.collection(uid).doc("Watchlist");
        userDoc.update({ 'Movies': firebase.firestore.FieldValue.arrayUnion(id3) })
    }
}

function unbookmark(tv_show, id3) {
    if (tv_show) {
        newbookmarks = []
        watchL = watchl_tvshows
        for (show in watchL) {
            if (watchL[show] != "") {
                newbookmarks.push(watchL[show])
            }
        }
        const index = watchL.indexOf(id3);
        if (index > -1) {
            newbookmarks.splice(index, 1);
        }
        var userDoc = db.collection(uid).doc("Watchlist");
        userDoc.update({ 'TVShows': newbookmarks })
    } else {
        newbookmarks = []
        watchL = watchl_movies
        for (movie in watchL) {
            if (watchL[movie] != "") {
                newbookmarks.push(watchL[movie])
            }
        }
        const index = watchL.indexOf(id3);
        if (index > -1) {
            newbookmarks.splice(index, 1);
        }
        var userDoc = db.collection(uid).doc("Watchlist");
        userDoc.update({ 'Movies': newbookmarks })
    }
}

function fav(element, tv_show) {
    id3 = element.id.split('_')[1]
    id2 = "fav_" + element.id.split('_')[1]
    const img = document.getElementById(id2);
    if (element.checked) {
        img.src = "src/fav_after.png.svg"
        favorite(tv_show, id3)
    } else {
        img.src = "src/fav_before.png.svg"
        unfavorite(tv_show, id3)
    }
}

function watch(element, tv_show) {
    id3 = element.id.split('_')[1]
    id2 = "watch_" + element.id.split('_')[1]
    const img = document.getElementById(id2);
    if (element.checked) {
        img.src = "src/watchlist_after.svg"
        bookmark(tv_show, id3)
    } else {
        img.src = "src/watchlist_before.svg"
        unbookmark(tv_show, id3)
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

function load(movies, oscars) {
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

    const profile_photo = img + data['profile_path'];
    const watch_providers = "/watch/providers?api_key=***REMOVED***";
    html = ``
    html += `<div id="movies" style="margin-top: 50px"><table id="movies_table"><tr><th>Watched</th><th>Favorites</th><th>Watchlist</th>
                    <th>Title</th><th>Role</th><th>Genre</th><th>Rating</th></tr>`;
    movies.sort()
    stats = 0;
    score = 0;
    totalMovies = 0;
    most_popular_popularity = 0
    most_popular_backdrop = ""

    for (movie in movies) {
        popularity = movies[movie][6]
        imdb_rating = movies[movie][4]
        movie_title = movies[movie][1];
        movie_id = movies[movie][5]
        role = movies[movie][2]
        genres = movies[movie][3]
        if ((parseInt(imdb_rating) > most_popular_popularity) && (movies[movie][7] != null) && !(role.includes("Self")) && !(role.includes(data['name'])) && !(genres.includes('Documentary')) && !(genres.includes('TV Show'))) {
            most_popular_popularity = imdb_rating
            most_popular_backdrop = img2 + movies[movie][7]
        }
        titleToLook = movie_title.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-")
        release_date = movies[movie][0];

        tv_show = genres.includes("TV Show")


        movie_id = movie_id.toString()

        if ((imdb_rating != null) && role != null && role != "") {
            if (!(genres.includes('Documentary'))) {
                totalMovies += 1;
            }
            if (!tv_show) {
                if (movies_watched.includes(movie_id)) {
                    stats += 1
                    if (!(genres.includes('Documentary'))) {
                        if (fav_movies.includes(movie_id)) {
                            score += 3
                        }
                        if (Object.keys(rewatched_counter).includes(movie_id.toString())) {
                            score += rewatched_counter[movie_id]
                        }
                        else {
                            score += 1;
                        }
                    }
                    if (!watchl_movies.includes(movie_id) && !fav_movies.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}" checked></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" />
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_before.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" />
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_before.svg" /></label></td><td><a onClick="seeMovie(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    } else if (watchl_movies.includes(movie_id) && !fav_movies.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}" checked></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" />
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_before.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" checked />
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_after.svg" /></label></td><td><a onClick="seeMovie(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    } else if (watchl_movies.includes(movie_id) && fav_movies.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}" checked></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" checked/>
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_after.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" checked />
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_after.svg" /></label></td><td><a onClick="seeMovie(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    } else if (!watchl_movies.includes(movie_id) && fav_movies.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}" checked></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" checked/>
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_after.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" />
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_before.svg" /></label></td><td><a onClick="seeMovie(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    }
                } else {
                    if (!(genres.includes('Documentary'))) {
                        if (watchl_movies.includes(movie_id)) {
                            score += 2;
                        }
                    }
                    if (!watchl_movies.includes(movie_id) && !fav_movies.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}"></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" />
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_before.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" />
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_before.svg" /></label></td><td><a onClick="seeMovie(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    } else if (watchl_movies.includes(movie_id) && !fav_movies.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}"></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" />
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_before.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" checked />
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_after.svg" /></label></td><td><a onClick="seeMovie(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    } else if (watchl_movies.includes(movie_id) && fav_movies.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}"></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" checked/>
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_after.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" checked />
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_after.svg" /></label></td><td><a onClick="seeMovie(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    } else if (!watchl_movies.includes(movie_id) && fav_movies.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}"></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" checked/>
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_after.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" />
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_before.svg" /></label></td><td><a onClick="seeMovie(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    }
                }
            } else {
                if (watched_tvshows.includes(movie_id)) {
                    stats += 1;
                    if (!(genres.includes('Documentary'))) {
                        if (fav_tvshows.includes(movie_id)) {
                            score += 3
                        }
                        else {
                            score += 1;
                        }
                    }
                    if (!watchl_tvshows.includes(movie_id) && !fav_tvshows.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}" checked></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" />
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_before.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" />
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_before.svg" /></label></td><td><a onClick="seeTVShow(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    } else if (watchl_tvshows.includes(movie_id) && !fav_tvshows.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}" checked></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" />
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_before.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" checked/>
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_after.svg" /></label></td><td><a onClick="seeTVShow(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    } else if (watchl_tvshows.includes(movie_id) && fav_tvshows.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}" checked></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" checked/>
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_after.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" checked/>
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_after.svg" /></label></td><td><a onClick="seeTVShow(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    } else if (!watchl_tvshows.includes(movie_id) && fav_tvshows.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}" checked></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" checked/>
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_after.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}"/>
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_before.svg" /></label></td><td><a onClick="seeTVShow(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    }
                } else {
                    if (!(genres.includes('Documentary'))) {
                        if (watchl_tvshows.includes(movie_id)) {
                            score += 2;
                        }
                    }
                    if (!watchl_tvshows.includes(movie_id) && !fav_tvshows.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}"></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" />
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_before.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" />
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_before.svg" /></label></td><td><a onClick="seeTVShow(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    } else if (watchl_tvshows.includes(movie_id) && !fav_tvshows.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}"></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" />
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_before.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" checked/>
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_after.svg" /></label></td><td><a onClick="seeTVShow(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    } else if (watchl_tvshows.includes(movie_id) && fav_tvshows.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}"></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" checked/>
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_after.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}" checked/>
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_after.svg" /></label></td><td><a onClick="seeTVShow(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    } else if (!watchl_tvshows.includes(movie_id) && fav_tvshows.includes(movie_id)) {
                        html += `<tr><td><input class="watched" type="checkbox" onchange='handleChange(this, ${tv_show});' id="${movie_id}"></td><td><input style="display: none;" onchange='fav(this, ${tv_show});' type="checkbox" id="favlable_${movie_id}" checked/>
                                        <label id = "lab" for="favlable_${movie_id}"><img style="height: 20px;" id="fav_${movie_id}" src="src/fav_after.png.svg" /></label></td><td>
                                        <input style="display: none;" onchange='watch(this, ${tv_show});' type="checkbox" id="save_${movie_id}"/>
                                        <label id = "lab" for="save_${movie_id}"><img style="height: 20px;" id="watch_${movie_id}" src="src/watchlist_before.svg" /></label></td><td><a onClick="seeTVShow(${movie_id}, '${titleToLook}')">${movie_title}</a> (${release_date})</td>
                                    <td>${role}</td>`
                    }
                }
            }
            html += `<td>`;
            add_genres = ''
            for (genre in genres) {
                add_genres += `${genres[genre]}, `
            }
            add_genres = add_genres.substring(0, add_genres.length - 2)
            html += `${add_genres}`;
            html += `</td>`
            html += `<td>${imdb_rating}</td></tr>`
            if ((movies_watched.includes(movie_id) && !tv_show) || (watched_tvshows.includes(movie_id) && tv_show)) {
                for (review in reviews) {
                    if (reviews[review][0] == movie_id) {
                        html += `<tr style="background-color: rgb(31, 32, 34)"><td>Review:</td><td colspan="5">${reviews[review][1]}</td><td>${reviews[review][2]}</td>`
                    }
                }
                if (!(reviews_id.includes(movie_id))) {
                    html += `<tr style="background-color: rgb(31, 32, 34)"><td>Review:</td><td colspan="5"></td><td></td>`
                }
            }
        }
    }


    html += `</table></div></div>`;
    document.body.innerHTML = initial_html;
    document.body.innerHTML += html;

    document.getElementById('actor_photo').src = profile_photo;
    document.getElementById('actor_name').innerHTML = data['name']

    const oscar_div = document.getElementById('oscars').innerHTML = oscars
    seenNumber = stats
    stats /= totalMovies;
    stats *= 100;
    stats = Math.round(stats)
    var userDoc = db.collection(uid).doc("FavActors");
    actorStats = {}
    actorStats[data['id']] = score;
    userDoc.update(actorStats);
    userDoc.get().then(function (doc) {
        actrs = []
        for (item in doc.data()) {
            item = [doc.data()[item], parseInt(item)]
            actrs.push(item)
        }
        actrs.sort((a, b) => a[0] - b[0]);
        actrs.reverse()
        num = 0
        for (act in actrs) {
            num++;
            if (JSON.stringify(actrs[act]) == JSON.stringify([score, parseInt(data['id'])])) {
                break;
            }
        }
        document.getElementById('ranking').innerHTML = "#" + num + " (" + score + ")";
    })

    myProgress = document.getElementById('myProgress')
    myProgress.innerHTML = `<div id="myBar" style="height:30px; border-radius: 17px; width: 0%; background-color: green">${stats}%</div>`
    myBar = document.getElementById('myBar')
    myBar.style.width = (stats).toString() + '%';
    document.getElementById('movie-backdrop').style.backgroundImage = `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${most_popular_backdrop})`;
    checkboxes = document.getElementsByClassName('watched')
}

function submit() {
    id_of_review = sessionStorage.review_id
    const opinion = document.getElementById('Opinion');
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
}

uid = sessionStorage.userID;
oscars = {}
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
fav_actors = []

db.collection("Actors").get().then(snapshot => {
    data3 = snapshot.docs;
    data3.forEach(doc => {
        if (doc.id == "actors") {
            sessionStorage.actors_added = (doc.data()["added"]);
        }
    });
});

db.collection("Oscars").get().then(snapshot => {
    data3 = snapshot.docs
    data3.forEach(doc => {
        oscars[doc.data().tmdb_id] = doc.data()
    });
});

rewatched_counter = {}

db.collection(uid).get().then(snapshot => {
    actor = JSON.parse(sessionStorage.data)
    data3 = snapshot.docs;
    data3.forEach(doc => {
        if (doc.id == "Movies") {
            movies_watched = (doc.data()["Seen"]);
        } else if (doc.id == "Watchlist") {
            watchl_movies = doc.data()["Movies"]
            watchl_tvshows = doc.data()["TVShows"]
        } else if (doc.id == "Favorites") {
            fav_movies = doc.data()["Movies"]
            fav_tvshows = doc.data()["TVShows"]
        } else if (doc.id == "TVShows") {
            watched_tvshows = (doc.data()["Seen"]);
        } else if (doc.id == "FavActors") {
            fav_actors = (doc.data());
        } else if (doc.id == "Rewatched") {
            for (item in (doc.data())) {
                rewatched_counter[item] = doc.data()[item];
            }
        }
    });
});
movies = []
movies_info = []

db.collection(uid).get().then(snapshot4 => {
    reviews = []
    reviews_id = []
    data2 = snapshot4.docs;
    data2.forEach(review => {
        if (review.id == "Reviews") {
            for (movie in review.data()) {
                for (key in review.data()[movie]) {
                    for (review_id in Object.keys(review.data()[movie][key])) {
                        id_movie = Object.keys(review.data()[movie][key])[review_id]
                        reviews_id.push(id_movie)
                        opinion = review.data()[movie][key][Object.keys(review.data()[movie][key])[review_id]]['Opinion']
                        rating = review.data()[movie][key][Object.keys(review.data()[movie][key])[review_id]]['Rating']
                        reviews.push(`${id_movie};${opinion};${rating};/`)
                        sessionStorage.reviews = reviews;
                        sessionStorage.reviews_id = reviews_id;
                    }

                }
            }
        }
    });
    response = fetch(complete_link_movies).then((response) => response.json())
        .then((data) => {
            for (movie in data['cast']) {
                if (!(movies.includes(data['cast'][movie]))) {
                    movies.push(data['cast'][movie])
                }
            }
        });

    r = fetch(complete_link_tv).then((r) => r.json())
        .then((d) => {
            for (tv_show in d['cast']) {
                if (!(movies.includes(d['cast'][tv_show]))) {
                    movies.push(d['cast'][tv_show])
                }
            }
        });
});

genres_in_api = {}

response3 = fetch(movieGenresLink).then((response3) => response3.json()).then((genres) => {
    for (genre in genres["genres"]) {
        genres_in_api[genres["genres"][genre]["id"]] = genres["genres"][genre]["name"]
    }
})

response3 = fetch(tvGenresLink).then((response3) => response3.json()).then((genres) => {
    for (genre in genres["genres"]) {
        genres_in_api[genres["genres"][genre]["id"]] = genres["genres"][genre]["name"]
    }
})


setTimeout(function () {
    getGenres(movies)
}, 1500);

const profile_photo = img + data['profile_path'];

document.getElementById('actor_photo').src = profile_photo;
document.getElementById('actor_name').innerHTML = data['name']