var config = {
    apiKey: "***REMOVED***",
    authDomain: "actordb-cf981.firebaseapp.com",
    projectId: "actordb-cf981",
    authDomain: "actordb-cf981.firebaseapp.com",
    databaseURL: "https://actordb-cf981.firebaseio.com",
    appId: "1:805906181872:web:8e901fcfe70720ec0d9c35",
};
uid = sessionStorage.userID;
sessionStorage.userIDList = uid;
lists_already = []
firebase.initializeApp(config);
const db = firebase.firestore();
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


setTimeout(function () {
    addDivs(my_lists)
}, 1000);

inital_html = document.getElementById('content')

const search_by_name = 'https://api.themoviedb.org/3/search/movie?api_key=***REMOVED***&query='
const img = 'https://image.tmdb.org/t/p/original'

function addListSubmitCancel() {
    let reviewPopUp = document.getElementById('review-popup2');
    reviewPopUp.style.visibility = "hidden"
}

function cancel() {
    let reviewPopUp = document.getElementById('review-popup');
    reviewPopUp.style.visibility = "hidden"
}
function submit() {
    let reviewPopUp = document.getElementById('review-popup');
    reviewPopUp.style.visibility = "hidden"
    const passcode = document.getElementById("passcode").value;
    const name = document.getElementById("name").value;
    db.collection("Watchlists").get().then(snapshot => {
        data3 = snapshot.docs;
        data3.forEach(doc => {
            if (name == (doc.id)) {
                if (doc.data()["AccessCode"] == passcode) {
                    var userDoc = db.collection("Watchlists").doc(doc.id);
                    newUser = {}
                    newUser[uid] = "Approved"
                    userDoc.update({ "Users": firebase.firestore.FieldValue.arrayUnion(newUser) })
                } else {
                    alert(`Wrong passcode for ${doc.data()["Name"]}`)
                }
            }
        });
    });
}

function searchMovies() {
    var id = document.getElementById("backdrop2").value;
    name = id.replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "+")
    response = fetch(search_by_name + name).then((response) => response.json())
        .then((data) => {
            load_profile(data, "movie")
        });
}


const api_key_actor = "?api_key=***REMOVED***"
const link = "https://api.themoviedb.org/3/movie/"

function load_profile(data) {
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
        div.innerHTML = `<a onclick="load_movie(${data.results[movie]['id']}, '${data.results[movie]["title"]}')"><img id="profile-pic" 
            src="${profile_photo}" class="img1" /></a><a><h3 style="margin:0px" class = "menu-item">
            ${data.results[movie]['title']}</h3></a>`;
        actors.appendChild(div);
    }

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
            docID = parseInt(Math.random() * 10000000);
            while (lists_already.includes(docID)) {
                docID = parseInt(Math.random() * 10000000);
            }
            docID = docID.toString()
            backdrop_path = (img + data['backdrop_path'])
            var userDoc = db.collection("Watchlists").doc(docID);
            userDoc.set({ "AccessCode": accessCode })
            userDoc.update({ "CoverPhoto": backdrop_path })
            userDoc.update({ "Movies": [] })
            userDoc.update({ "TV Shows": [] })
            userDoc.update({ "Name": name2 })
            users = {}
            users[uid] = "Owner"
            userDoc.update({ "Users": firebase.firestore.FieldValue.arrayUnion(users) })
            alert("List added")
        });
}

function load_movie(id, title) {
    sessionStorage.list_backdrop = id;
    sessionStorage.list_backdrop_name = title
    movies_found = document.getElementsByClassName("movie_found");
    for (movie in movies_found) {
        if (movies_found[movie].id == id) {
            movies_found[movie].style.border = "solid white"
        }
    }
}
function newList() {
    document.getElementById('adding').innerHTML = `<a onclick="joinList()" target="_blank"><img style="margin-top: 2%;" src="src/join_list.png" height="50%"/></a>
    <a onclick="addList()" target="_blank"><img style="margin-top: 2%;" src="src/new_list.png" height="50%"/></a>`;
}
function addList() {
    let reviewPopUp = document.getElementById('review-popup2');
    reviewPopUp.style.visibility = "visible"
}
function joinList() {
    let reviewPopUp = document.getElementById('review-popup');
    reviewPopUp.style.visibility = "visible"
}
function seeList(element) {
    sessionStorage.listID = element.id;
    window.open("list_result.html", "_self");
}

lists_added = []

function addDivs(my_lists) {
    html = ``;
    i = 1
    if (my_lists.length >= 5) {
        document.getElementById('content2').setAttribute("style", "height:wrap-content")
    } else {
        document.getElementById('content2').setAttribute("style", "height:100%")
    }
    if (my_lists.length >= 3) {
        for (x = 2; x < my_lists.length; x += 2) {
            html += `<div id="lists${i}" style="display: flex;"></div>`
            i++
        }
    }
    document.getElementById('content2').innerHTML += html
    loadLists(my_lists)
}

function loadLists(my_lists) {
    i2 = 0
    j2 = 0
    for (list in my_lists) {
        for (listInfo in my_lists[list]) {
            id = ""
            if (my_lists[list][listInfo] < 2) {
                id = my_lists[list][1]
            } else {
                id = my_lists[list][1]
                if (my_lists[list][listInfo]["Name"] != null) {
                    if (!lists_added.includes(id)) {
                        var profile_photo = "";
                        if (my_lists[list][listInfo]['CoverPhoto'] == null) {
                            profile_photo = "question_mark.png";
                        } else {
                            profile_photo = 'https://image.tmdb.org/t/p/w500/' + my_lists[list][listInfo]['CoverPhoto'];
                        }
                        div = `<div id="${id}" 
                                style="
                                height: 300px;
                                width: 45%;
                                margin-bottom: 50px;
                                position: relative;
                                padding: 0px;
                                float: left;
                                background-image: linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${profile_photo});
                                box-shadow: 0px 0px 6px #C2C2C2;
                                background-size: cover;
                                background-position: center;
                                border-radius: 16px;
                                margin-left: 50px;">
                                <a onclick="seeList(self)" id="some_id" style="cursor: pointer;">
                                    <h3 style="width:max-content;position:absolute;font-size:30px;bottom:20px; right:20px;color:white">
                                    ${my_lists[list][listInfo]['Name']}</h3>
                                </a>
                            </div >
                            `
                        if (i2 == 2) {
                            j2++;
                            i2 = 0
                        }
                        const lists_div = document.getElementById(`lists${j2}`);
                        lists_div.innerHTML += div;
                        lists_added.push(id)
                    }
                }
            }
        }
        i2++;
    }
}