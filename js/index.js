console.log(`%c                                                                        
                          **,                                                                        
     @@@@@@              *********                                                                   
    @@@@@@@@@          ((&((#((*****                                                                 
    .@@%%&%%&&&        &&&&&&&(((***                                                                 
    &&&&&&@ &&        &&&&&&&&&((*** &                                                               
   &&&&&&&&&&         &&&&&&&&&(    %%                                                               
          &&          &&&&&&&&&&  %&%                                                                
           &&          %&%      % %%                                                                 
           &&&     @@@@&&%@@    %%%                                                                  
            &&&*  *@@@@@@@@&      %                                                                  
            //****//////**/**                                                                        
             /****/////***/**                                                                        
                 *////****/***                                                                       
                                                                                                      ` + `%c
                                                                                                      ` + `%c
H      H   EEEEEEEE   L       L       OOOOOOO
H      H   E          L       L       O     O
H      H   E          L       L       O     O
HHHHHHHH   EEEEEE     L       L       O     O
H      H   E          L       L       O     O
H      H   E          L       L       O     O
H      H   EEEEEEEE   LLLLL   LLLLL   OOOOOOO

THANK YOU FOR USING THIS WEBSITE, IT TOOK A 
            LONG TIME TO FINISH.`, "background: black; color: red", "color:none", "color:green")


const results = document.getElementById("results");

const api_key_actor = "?api_key=***REMOVED***"
const link = "https://api.themoviedb.org/3/person/"
const api_key_movie = '/movie_credits?api_key=***REMOVED***'
const img = 'https://image.tmdb.org/t/p/w500/'
const search_by_name = 'https://api.themoviedb.org/3/search/person?api_key=***REMOVED***&query='
const linkMovie = "https://api.themoviedb.org/3/movie/"
const search_by_nameMovie = 'https://api.themoviedb.org/3/search/movie?api_key=***REMOVED***&query='
const linkTVSHOW = "https://api.themoviedb.org/3/tv/"
const search_by_nameTVSHOW = 'https://api.themoviedb.org/3/search/tv?api_key=***REMOVED***&query='

var config = {
    apiKey: "***REMOVED***",
    authDomain: "actordb-cf981.firebaseapp.com",
    projectId: "actordb-cf981",
    databaseURL: "https://actordb-cf981.firebaseio.com",
    appId: "1:805906181872:web:8e901fcfe70720ec0d9c35",
};

firebase.initializeApp(config);
const db = firebase.firestore();
const auth = firebase.auth();
db.settings({ timestampsInSnapshots: true });

var tvshows = document.getElementById("search-tvshow");
var movie = document.getElementById("search-movie");
var actor = document.getElementById("search-actor");
var director = document.getElementById("search-director");

function openTab(evt, cityName) {
    var i, tabcontent, tablinks;
    tabcontent = document.getElementsByClassName("tabcontent");
    for (i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
    }
    tablinks = document.getElementsByClassName("tablinks");
    for (i = 0; i < tablinks.length; i++) {
        tablinks[i].className = tablinks[i].className.replace(" active", "");
    }
    document.getElementById(cityName).style.display = "block";
    evt.currentTarget.className += " active";
    tvshows.value = null;
    movie.value = null;
    actor.value = null;
    director.value = null;
}


tvshows.addEventListener("keypress", function (event) {
    if (event.key === "Enter" && tvshows.value != null) {
        event.preventDefault();
        document.getElementById("btn-tvshow").click();
    }
});

movie.addEventListener("keypress", function (event) {
    if (event.key === "Enter" && movie.value != null) {
        event.preventDefault();
        document.getElementById("btn-movie").click();
    }
});

actor.addEventListener("keypress", function (event) {
    if (event.key === "Enter" && actor.value != null) {
        event.preventDefault();
        document.getElementById("btn-actor").click();
    }
});

director.addEventListener("keypress", function (event) {
    if (event.key === "Enter" && director.value != null) {
        event.preventDefault();
        document.getElementById("btn-director").click();
    }
});

function searchActor(element) {
    var id = element.value;
    name = id.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "+")
    response = fetch(search_by_name + name).then((response) => response.json())
        .then((data) => {
            actors = []
            for (actor2 in data['results']) {
                complete_link_actor = (link + data['results'][actor2]['id'].toString() + '-' + data['results'][actor2]['name'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + api_key_actor);
                response = fetch(complete_link_actor).then((response) => response.json())
                    .then((data) => {
                        if (!actors.includes(data)) {
                            actors.push(data)
                            load_profile(actors, "actors.html")
                        }
                    });
            }
        });
}

function searchDirector() {
    var id = director.value;
    name = id.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "+")
    response = fetch(search_by_name + name).then((response) => response.json())
        .then((data) => {
            actors = []
            for (actor2 in data['results']) {
                complete_link_actor = (link + data['results'][actor2]['id'].toString() + '-' + data['results'][actor2]['name'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + api_key_actor);
                response = fetch(complete_link_actor).then((response) => response.json())
                    .then((data) => {
                        if (!actors.includes(data)) {
                            actors.push(data)
                            load_profile(actors, "director_result.html")
                        }
                    });
            }
        });
}

function searchMovie() {
    var id = movie.value;
    name = id.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "+")
    response = fetch(search_by_nameMovie + name).then((response) => response.json())
        .then((data) => {
            load_movie(data, "movies_result.html")
        });
}

function load_movie(data, page) {
    results.style.display = "block"
    var profile_photo = "";
    results.innerHTML = '<h1 style="color:white">Results</h1>';
    for (movie2 in data.results) {
        if (data.results[movie2]['poster_path'] == null) {
            profile_photo = "src/question_mark.png";
        } else {
            profile_photo = img + data.results[movie2]['poster_path'];
        }
        div = document.createElement("div");
        div.style.height = "max-content";
        div.style.width = "min-content"
        div.style.position = "relative"
        div.style.padding = "10px"
        div.style.float = "center"

        if (page == "movies_result.html") {
            title2 = data.results[movie2]['title'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-")
            div.innerHTML = `<a onclick='seeMovie(${data.results[movie2]['id']}, "${title2}", "${page}")'><img id="profile-pic" style="cursor:pointer; border:solid black;  border-radius:20px; height:150px" 
                    src="${profile_photo}" class="img1" /></a><a><h3 style="margin-bottom: 0px">
                    ${data.results[movie2]['title']}</h3></a>`;
        } else {
            title2 = data.results[movie2]['name'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-")
            div.innerHTML = `<a onclick='seeMovie(${data.results[movie2]['id']}, "${title2}", "${page}")'><img id="profile-pic" style="cursor:pointer; border:solid black; border-radius:20px; height:150px" 
                    src="${profile_photo}" class="img1" /></a><a><h3 style="margin-bottom: 10px">
                    ${data.results[movie2]['name']}</h3></a>`;
        }
        results.appendChild(div);
    }
}

function load_profile(data, page) {
    results.style.display = "block"
    var profile_photo = "";
    results.innerHTML = '<h1 style="color:white">Results</h1>';
    for (actor in data) {
        if (data[actor]['profile_path'] != null) {
            profile_photo = img + data[actor]['profile_path'];
        } else {
            profile_photo = "src/question_mark.png";
        }
        div = document.createElement("div");
        div.style.height = "max-content";
        div.style.width = "min-content"
        div.style.position = "relative"
        div.style.padding = "10px"
        div.style.float = "center"
        div.innerHTML = `<a onclick='seePerson("${data[actor]['id']}", "${data[actor]['name'].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace("'", "").replace(" ", "-")}", "${page}")'><img id="profile-pic" style="cursor:pointer; border:solid black; border-radius:20px; height:150px" src="${profile_photo}" class="img1" /></a><a><h3 class = "menu-item">${data[actor]['name']}</h3></a>`;
        results.appendChild(div);
        photo = document.getElementById('profile-pic');
        results.appendChild(div);
    }
}

function seeMovie(id, name, page) {
    const api_key_actor = "?api_key=***REMOVED***"
    const link = "https://api.themoviedb.org/3/movie/"
    id = id.toString();
    if (page == "movies_result.html") {
        completeLink = link + id + '-' + name.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + api_key_actor
        response = fetch(completeLink).then((response) => response.json())
            .then((data) => {
                sessionStorage.movie = JSON.stringify(data);
                window.open(page, '_self')
            });
    } else {
        completeLink = linkTVSHOW + id + '-' + name.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + api_key_actor
        response = fetch(completeLink).then((response) => response.json())
            .then((data) => {
                sessionStorage.movie = JSON.stringify(data);
                window.open(page, '_self')
            });
    }

}

function searchTvshow() {
    var id = tvshows.value;
    name = id.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "+")
    response3 = fetch(search_by_nameTVSHOW + name).then((response3) => response3.json())
        .then((data) => {
            load_movie(data, "tvshow_results.html")
        });
}

function seePerson(id, name, page) {
    const api_key_actor = "?api_key=***REMOVED***"
    const link = "https://api.themoviedb.org/3/person/"
    completeLink = link + id + '-' + name.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "-") + api_key_actor;
    response = fetch(completeLink).then((response) => response.json())
        .then((data) => {
            sessionStorage.data = JSON.stringify(data);
            window.open(page, '_self')
        })
}

function login() {
    window.open('login.html', '_self')
}

userId = "";

auth.onAuthStateChanged(user => {
    if (user) {
        sessionStorage.userID = user['uid']
        userId = user['uid']
        sessionStorage.email = (user['email'])
    }
    loadMain()
});

function loadMain() {
    auth.onAuthStateChanged(user => {
        email = sessionStorage.email
        if (user) {
            sessionStorage.userID = (user['uid']);
        } else {
            login()
        }
    });
}