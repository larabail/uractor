var config = {
    apiKey: "***REMOVED***",
    authDomain: "actordb-cf981.firebaseapp.com",
    projectId: "actordb-cf981",
    databaseURL: "https://actordb-cf981.firebaseio.com",
    appId: "1:805906181872:web:8e901fcfe70720ec0d9c35",
};

actors_with_oscars = [];
const actorsList = document.getElementById("all_actors");
const pagination = document.getElementById("pagination");
const actorsPerPage = 100;
let currentPage = 1;
firebase.initializeApp(config);
const db = firebase.firestore();
db.settings({ timestampsInSnapshots: true });
oscars = {}

db.collection("Oscars").get().then(snapshot => {
    data3 = snapshot.docs
    data3.forEach(doc => {
        oscars[doc.data().tmdb_id] = doc.data()
    });
    i = 0
    for (person in oscars) {
        name = oscars[person]["name"].replace(/[^a-zA-Z\d\s']/g, '').replace("'", "").replace(" ", "+");
        id = oscars[person]['tmdb_id'];
        if (id != 0) {
            item_to_add = [id, link + id + '-' + name + api_key_actor]
            const containsSubArray = actors_with_oscars.some(item => item.toString() === item_to_add.toString());
            if (!containsSubArray) { actors_with_oscars.push(item_to_add); i++ }
            if (i == Object.keys(oscars).length) {
                setTimeout(function () {
                    displayActors(currentPage);
                    displayPagination();
                }, 500);
            }
        }
    }
});

const link = "https://api.themoviedb.org/3/person/"
const api_key_actor = "?api_key=***REMOVED***"
const search_by_name = 'https://api.themoviedb.org/3/search/person?api_key=***REMOVED***&query='
const img = 'https://image.tmdb.org/t/p/w500/'

function displayActors(page) {
    actorsList.innerHTML = "";
    const start = (page - 1) * actorsPerPage;
    const end = start + actorsPerPage;
    const pageActors = actors_with_oscars.slice(start, end);
    pageActors.forEach(actor => {
        link_search = actor[1]
        id_actor = actor[0]
        response = fetch(link_search).then((response) => response.json())
            .then((data) => {
                department = data['known_for_department'];
                id_person = data['id'];
                photo = img + data['profile_path']
                if (data['profile_path'] == null && department == "Acting") {
                    html = `<a onClick="handleChange(${id_person})"><div class="aimg" style="display: flex;
                                    align-items: center;
                                    justify-content: center; background-color: grey; float:left; height:150px">${data['name']}</div></a>`
                } else if (data['profile_path'] == null && department != "Acting") {
                    html = `<a onClick="handleChange2(${id_person})"><div class="aimg" style="display: flex;
                                    align-items: center;
                                    justify-content: center; background-color: grey; float:left; height:150px">${data['name']}</div></a>`
                } else if (department == "Acting") {
                    html = `<a onClick="handleChange(${id_person})"><div class="aimg" style="display: flex;
                                    align-items: center;
                                    justify-content: center; float:left; height:150px"><img class="aimg" style="margin-bottom: 0px" src="${photo}"/></div></a>`;
                } else {
                    html = `<a onClick="handleChange2(${id_person})"><div class="aimg" style="display: flex;
                                    align-items: center;
                                    justify-content: center; float:left; height:150px;"><img class="aimg" style="margin-bottom: 0px" src="${photo}"/></div></a>`
                }
                actorsList.innerHTML += html
            });

    });
}

function displayPagination() {
    const totalPages = Math.ceil(actors_with_oscars.length / actorsPerPage);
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
            displayActors(currentPage);
            displayPagination();
        });
        pagination.appendChild(pageBtn);
    }
}

function handleChange(id_actor) {
    const api_key_actor = "?api_key=***REMOVED***"
    const link = "https://api.themoviedb.org/3/person/"
    response = fetch(link + id_actor + api_key_actor).then((response) => response.json())
        .then((data2) => {
            sessionStorage.data = JSON.stringify(data2);
            window.open('actors.html', "_self");
        });
}

function handleChange2(id_other) {
    const api_key_actor = "?api_key=***REMOVED***"
    const link = "https://api.themoviedb.org/3/person/"
    response = fetch(link + id_other + api_key_actor).then((response) => response.json())
        .then((data2) => {
            sessionStorage.data = JSON.stringify(data2);
            window.open('director_result.html', "_self");
        });
}