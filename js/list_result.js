function addMovie() {
    let reviewPopUp = document.getElementById('add-movie-popup');
    reviewPopUp.style.visibility = "visible"
}

const search_by_name = 'https://api.themoviedb.org/3/search/movie?api_key=***REMOVED***&query='
const search_by_nameShow = 'https://api.themoviedb.org/3/search/tv?api_key=***REMOVED***&query='
listID = sessionStorage.listID
function seeMovie(id) {
    const api_key_actor = "?api_key=***REMOVED***"
    const link = "https://api.themoviedb.org/3/movie/"
    response = fetch(link + id + api_key_actor).then((response) => response.json())
        .then((data) => {
            sessionStorage.movie = JSON.stringify(data);
            window.open('movies_result.html', "_self");
        });
}

function seeTVShow(id) {
    const api_key_actor = "?api_key=***REMOVED***"
    const link = "https://api.themoviedb.org/3/tv/"
    response = fetch(link + id + api_key_actor).then((response) => response.json())
        .then((data) => {
            sessionStorage.movie = JSON.stringify(data);
            window.open('tvshow_results.html', "_self");
        });
}

function deleteList() {
    delete_confirm = confirm("Are you sure you want to delete this movie?");
    if (delete_confirm) {
        db.collection("Watchlists").doc(listID).delete();
        document.body.innerHTML = `<div class="actor" style="width:100%;height:100%;"><h1 style="margin-top: 200px;" id="actor_name">THE LIST HAS BEEN DELETED</h1><div class="tool-bar" style="z-index: 900;">
        <a href="index.html"><img class="logo-tool-bar" src="src/logo.png" style="height: 90%;
            margin: 10px;
            float: left;
            cursor: pointer;" /></a>
        <a href="profile.html"><img class="profile-tool-bar" src="src/main_profile.png" /></a>
        <a style="color: white;" href="all_actors.html">
            <p class="tool-bar-link" style="float:right">Searched Actors</p>
        </a>
        <a style="color: white;" href="calendar.html">
            <p class="tool-bar-link" style="float:right">Calendar</p>
        </a>
        <a style="color: white;" href="oscars.html">
            <p class="tool-bar-link" style="float:right">Oscars</p>
        </a>
    </div></div>`
    }
}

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
const api_key_actor = "?api_key=***REMOVED***"
const link = "https://api.themoviedb.org/3/movie/"
const link2 = "https://api.themoviedb.org/3/tv/"
const img = 'https://image.tmdb.org/t/p/w500/'
const img2 = 'https://image.tmdb.org/t/p/original'

lists_already = []
db.settings({ timestampsInSnapshots: true });
const auth = firebase.auth();
my_lists = []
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
        sessionStorage.lists_already = lists_already;
    });
});

db.collection(uid).get().then(snapshot => {
    data3 = snapshot.docs;
    data3.forEach(doc => {
        if (doc.id == "Favorites") {
            sessionStorage.favorites = (doc.data()["Movies"]);
        }
    });
});
db.collection("Watchlists").get().then(snapshot => {
    data3 = snapshot.docs;
    data3.forEach(doc => {
        users = doc.data()['Users'];
        for (user in users) {
            if (Object.keys(users[user]).includes(uid)) {
                user2 = users[user][uid]
                if ((user2 == "Owner" || user2 == "Approved") && doc.id == listID) {
                    document.body.innerHTML += `<div id="review-popup2"
                                                    style="position:fixed; visibility: hidden; z-index: 950; margin:0; width:100%; height:100%; background-color: rgba(0, 0, 0, 0.849); text-align: center; color:white">
                                                    <div id="review"
                                                        style="margin-left: 25%; width: 50%; background-color:#1a3869; height:fit-content; border-radius: 17px; box-shadow:1px 1px 10px white">
                                                        <div id="add">
                                                            <h1 id="actor_name">Edit List</h1>
                                                            <label class="add_label" for="name2">List Name</label>
                                                            <input class="add_input" type="text" id="name2" name="name2" value=${doc.data()['Name']}><br>
                                                            <label class="add_label" for="backdrop2">Name of The Movie You'd Like as Cover</label>
                                                            <input class="add_input" type="text" id="backdrop2" name="backdrop2" onkeyup="searchMovies2()"><br>
                                                            <label class="add_label" for="name">Select Only One Title</label>
                                                            <div id="actors2" style="overflow-y:scroll;width:70%; margin-left:17%; margin-top:2%; height: 150px;">
                                                            </div>
                                                            <label class="add_label" for="accessCode2">Access Code For Other People</label>
                                                            <input class="add_input" type="text" id="accessCode2" name="accessCode2" value=${doc.data()['AccessCode']}><br>
                                                            <input class="add_button" type="submit" value="Modify" onclick="addListSubmit()">
                                                            <input class="add_button" type="submit" value="Cancel" onclick="addListSubmitCancel()">
                                                        </div>
                                                    </div>
                                                </div>
                                                <div class="actor" style="width:100%;padding-bottom:10%;padding-top:10%;margin-top:75px;
                                                margin-bottom: 20px;border-radius: 17px;background-image: linear-gradient(rgba(0,0,0,0.8), 
                                                rgba(0,0,0,0.8)), url(${doc.data()['CoverPhoto']});background-position:top;background-size:cover">
                                                <button style="position:absolute; right:10px; top:90px; background-color:transparent; color:white; border:none;cursor:pointer" onclick="edit()"><img style="width:30px" src="src/edit.png"/></button>
                                                <h1 id="actor_name">${doc.data()['Name']}</h1>
                                                <h2 id="actor_name" style="font-size:15px">List Id: ${doc.id}</h2>
                                                <h2 id="actor_name" style="font-size:15px">Passcode: ${doc.data()['AccessCode']}</h2></br></div>
                                                <div class="actor"><h1 id="actor_name"></h1><div id="all_actors" style="z-index: 850; position:relative; padding-left:0 ; margin-top:2%; padding-bottom: 100px"></div></div>`

                    i = 0;
                    moviesInDoc = doc.data()['Movies']
                    for (movie in doc.data()['Movies']) {
                        html = ""
                        const movies = document.getElementById("all_actors");
                        response = fetch(link + doc.data()['Movies'][movie] + api_key_actor).then((response) => response.json())
                            .then((data) => {
                                if (data['poster_path'] != null) {
                                    photo = img + data['poster_path']
                                } else {
                                    photo = "src/question_mark.png"
                                }
                                all_actors.innerHTML += `<div class="movieDiv"><a onClick="seeMovie(${data['id']})">
                                    <img style="margin-bottom: 0px; margin-top:10px; width:150px" class="aimg" src="${photo}"/></a>
                                    <div class="optionsMovie">
                                        <a onclick="favorite(${data['id']})"><img class="optionsImage" src="src/favorites_list.png"/></a>
                                        <a onclick="markWatched(${data['id']})"><img class="optionsImage" src="src/seen_lists.png"/></a>
                                        <a onclick="removeMovie(${data['id']})"><img class="optionsImage" src="src/delete_movie.png"/></a>
                                    </div></div>`
                                i++;
                                if (doc.data()["TV Shows"].length == 0 && i == doc.data()['Movies'].length) {
                                    all_actors.innerHTML += `<div style="display:inline-block"><a onClick="addMovie()">
                                        <img class="aimgList" style="margin-top:20px;width:150px;" src="src/add_movie.png"/></a>
                                        </div></br><button style="cursor:pointer;margin:10px;font-size:15px; border-radius:16px; height:50px; width:fit-content; color:white; 
                                        background-color: transparent;border:solid red 5px" onclick="deleteList()">Delete List</button>`
                                }
                            });
                    }
                    j = 0;
                    showsInDoc = doc.data()['TV Shows']
                    for (show in doc.data()['TV Shows']) {
                        html = ""
                        const movies = document.getElementById("all_actors");
                        response = fetch(link2 + doc.data()['TV Shows'][show] + api_key_actor).then((response) => response.json())
                            .then((data) => {
                                if (data['poster_path'] != null) {
                                    photo = img + data['poster_path']
                                } else {
                                    photo = "src/question_mark.png"
                                }
                                all_actors.innerHTML += `<div class="movieDiv"><a onClick="seeTVShow(${data['id']})">
                                    <img style="margin-bottom: 0px; margin-top:10px; width:150px" class="aimg" src="${photo}"/></a>
                                    <div class="optionsMovie">
                                        <a onclick="favoriteShow(${data['id']})"><img class="optionsImage" src="src/favorites_list.png"/></a>
                                        <a onclick="markWatchedShow(${data['id']})"><img class="optionsImage" src="src/seen_lists.png"/></a>
                                        <a onclick="removeShow(${data['id']})"><img class="optionsImage" src="src/delete_movie.png"/></a>
                                    </div></div>`
                                if (j == doc.data()['TV Shows'].length - 1) {
                                    all_actors.innerHTML += `<div style="display:inline-block"><a onClick="addMovie()">
                                        <img class="aimgList" style="margin-top:20px;width:150px;" src="src/add_movie.png"/></a>
                                        </div></br><button style="cursor:pointer;margin:10px;font-size:15px; border-radius:16px; height:50px; width:fit-content; color:white; 
                                        background-color: transparent;border:solid red 5px" onclick="deleteList()">Delete List</button>`
                                }
                                j++;
                            });
                    }

                    if (doc.data()["Movies"].length == 0) {
                        all_actors.innerHTML += `<div style="display:inline-block"><a onClick="addMovie()">
                                        <img class="aimgList" style="margin-top:20px;width:150px;" src="src/add_movie.png"/></a>
                                        </div></br><button style="cursor:pointer;margin:10px;font-size:15px; border-radius:16px; height:50px; width:fit-content; color:white; 
                                        background-color: transparent;border:solid red 5px" onclick="deleteList()">Delete List</button>`
                    }
                }
            }

        }
    });
});

function removeMovie(id) {
    id = id.toString()
    db.collection("Watchlists").doc(listID).get().then(doc => {
        movies = doc.data()['Movies']
        const index = movies.indexOf(id);
        if (index > -1) {
            movies.splice(index, 1);
        }
        var userDoc = db.collection("Watchlists").doc(listID);
        delete_confirm = confirm("Are you sure you want to delete this movie?");
        if (delete_confirm) {
            userDoc.update({ "Movies": movies })
        }
    });
}

function favorite(id) {
    favs = sessionStorage.favorites.split(',')
    var userDoc = db.collection(uid).doc("Favorites");
    userDoc.update({ 'Movies': firebase.firestore.FieldValue.arrayUnion(id) })
}

function markWatched(id) {
    var userDoc = db.collection(uid).doc("Movies");
    id = id.toString();
    userDoc.update({ 'Seen': firebase.firestore.FieldValue.arrayUnion(id.toString()) })
    sessionStorage.review_id = id.toString();
    const panel = document.getElementById("slideInPanel");
    panel.style.right = "0px";
}

function addListSubmitCancel() {
    const panel = document.getElementById("slideInPanel");
    panel.style.right = "-35%";
}

function searchMovies2() {
    var id = document.getElementById("backdrop2").value;
    name = id.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "+")
    response = fetch(search_by_name + name).then((response) => response.json())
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
            profile_photo = img2 + data.results[movie]['poster_path'];
        }
        div = document.createElement("div");
        div.style.height = "175px";
        div.style.width = "min-content"
        div.style.position = "relative"
        div.style.padding = "10px"
        div.style.float = "left"
        div.className = "movie_found"
        div.setAttribute("id", data.results[movie]['id'])
        div.innerHTML = `<a onclick="load_movie2(${data.results[movie]['id']}, '${data.results[movie]["title"].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-")}')"><img id="profile-pic" 
            src="${profile_photo}" class="img1" /></a><a><h3 style="margin:0px" class = "menu-item">
            ${data.results[movie]['title']}</h3></a>`;
        actors.appendChild(div);
    }

}

function edit() {
    let reviewPopUp = document.getElementById('review-popup2');
    reviewPopUp.style.visibility = "visible"
}

function addListSubmit() {
    let reviewPopUp = document.getElementById('review-popup2');
    reviewPopUp.style.visibility = "hidden"
    const name2 = document.getElementById('name2').value;
    const accessCode = document.getElementById('accessCode2').value;
    id = sessionStorage.list_backdrop;
    name = sessionStorage.list_backdrop_name
    name = name.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-")
    response = fetch(link + id + '-' + name + api_key_actor).then((response) => response.json())
        .then((data) => {
            backdrop_path = (img2 + data['backdrop_path'])
            var userDoc = db.collection("Watchlists").doc(listID);
            userDoc.set({ "AccessCode": accessCode })
            userDoc.update({ "CoverPhoto": backdrop_path })
            userDoc.update({ "Movies": moviesInDoc })
            userDoc.update({ "TV Shows": showsInDoc })
            userDoc.update({ "Name": name2 })
            users = {}
            users[uid] = "Owner"
            userDoc.update({ "Users": firebase.firestore.FieldValue.arrayUnion(users) })
            alert("Modified")
        });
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
}

function cancel() {
    const panel = document.getElementById("slideInPanel");
    panel.style.right = "-35%";
}

function removeShow(id) {
    id = id.toString()
    db.collection("Watchlists").doc(listID).get().then(doc => {
        movies = doc.data()['TV Shows']
        const index = movies.indexOf(id);
        if (index > -1) {
            movies.splice(index, 1);
        }
        var userDoc = db.collection("Watchlists").doc(listID);
        delete_confirm = confirm("Are you sure you want to delete this show?");
        if (delete_confirm) {
            userDoc.update({ "TV Shows": movies })
        }
    });
}

function favoriteShow(id) {
    favs = sessionStorage.favorites.split(',')
    var userDoc = db.collection(uid).doc("Favorites");
    userDoc.update({ 'TVShows': firebase.firestore.FieldValue.arrayUnion(id) })
}

function markWatchedShow(id) {
    var userDoc = db.collection(uid).doc("TVShows");
    id = id.toString();
    userDoc.update({ 'Seen': firebase.firestore.FieldValue.arrayUnion(id.toString()) })
    sessionStorage.review_id = id.toString();
    const panel = document.getElementById("slideInPanel");
    panel.style.right = "0px";

}

function cancel2() {
    let reviewPopUp = document.getElementById('add-movie-popup');
    reviewPopUp.style.visibility = "hidden"
}

function submit2() {
    let reviewPopUp = document.getElementById('add-movie-popup');
    reviewPopUp.style.visibility = "hidden"
    type = document.getElementById('type').value;
    id2 = sessionStorage.id_movie_to_add
    var userDoc = db.collection("Watchlists").doc(listID);
    if (type == "movie") {
        userDoc.update({ "Movies": firebase.firestore.FieldValue.arrayUnion(id2) })
    } else {
        userDoc.update({ "TV Shows": firebase.firestore.FieldValue.arrayUnion(id2) })
    }
}

function load_profile(data, type) {
    var profile_photo = "";
    const actors = document.getElementById('actors');
    actors.innerHTML = '';
    for (movie in data.results) {
        if (data.results[movie]['poster_path'] == null) {
            profile_photo = "src/question_mark.png";
        } else {
            profile_photo = img + data.results[movie]['poster_path'];
        }
        div = document.createElement("div");
        div.style.height = "175px";
        div.style.width = "min-content"
        div.style.position = "relative"
        div.style.padding = "10px"
        div.style.float = "left"
        div.className = "movie_found"
        div.setAttribute("id", data.results[movie]['id'])
        if (type == "movie") {
            div.innerHTML = `<a onclick="load_movie(${data.results[movie]['id']})"><img id="profile-pic" 
            src="${profile_photo}" class="img1" /></a><a><h3 style="margin:0px" class = "menu-item">
            ${data.results[movie]['title']}</h3></a>`;
        } else {
            div.innerHTML = `<a onclick="load_show(${data.results[movie]['id']})"><img id="profile-pic" 
            src="${profile_photo}" class="img1" /></a><a><h3 style="margin:0px" class = "menu-item">
            ${data.results[movie]['name']}</h3></a>`;
        }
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

function load_movie(id) {
    sessionStorage.id_movie_to_add = id;
    movies_found = document.getElementsByClassName("movie_found");
    for (movie in movies_found) {
        if (movies_found[movie].id == id) {
            movies_found[movie].style.border = "solid white"
        }
    }
}

function load_show(id) {
    sessionStorage.id_movie_to_add = id;
    movies_found = document.getElementsByClassName("movie_found");
    for (movie in movies_found) {
        if (movies_found[movie].id == id) {
            movies_found[movie].style.border = "solid white"
        }
    }
}

function searchMovies() {
    type = document.getElementById('type').value;
    var id = document.getElementById("name").value;
    name = id.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "+")
    if (type == "movie") {
        response = fetch(search_by_name + name).then((response) => response.json())
            .then((data) => {
                load_profile(data, "movie")
            });
    } else {
        response = fetch(search_by_nameShow + name).then((response) => response.json())
            .then((data) => {
                load_profile(data, "tvshow")
            });
    }
}