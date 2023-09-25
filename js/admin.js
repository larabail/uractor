uid = sessionStorage.userID;

var config = {
    apiKey: "***REMOVED***",
    authDomain: "actordb-cf981.firebaseapp.com",
    projectId: "actordb-cf981",
    databaseURL: "https://actordb-cf981.firebaseio.com",
    appId: "1:805906181872:web:8e901fcfe70720ec0d9c35"
};

firebase.initializeApp(config);
const db = firebase.firestore();

db.settings({ timestampsInSnapshots: true });

db.collection("Admin").get().then(snapshot => {
    data3 = snapshot.docs;
    data3.forEach(doc => {
        if (Object.keys(doc.data()).includes("users")) {
            adminUsers = doc.data()['users'];
            if (adminUsers.includes(uid)) {
                document.body.innerHTML = `<header>
                <h1>Admin Dashboard</h1>
            </header>
            <div class="container">
                <nav>
                    <ul>
                        <li><a href="javascript:void(0);" class="tablink active" onclick="openTab(event, 'Recommendations')">Recommendations</a></li>
                        <li><a href="javascript:void(0);" class="tablink" onclick="openTab(event, 'Actor')">Actor of the Week</a></li>
                    </ul>
                </nav>        
                <!-- Actor Tab -->
                <div id="Actor" class="tab-content">
                    <!-- Displaying an image (you can replace the 'src' with your desired image URL) -->
                    <img src="https://upload.wikimedia.org/wikipedia/commons/b/bc/Unknown_person.jpg" alt="Your Image Description" style="display: block; margin: 0 auto; height: 30%; border-radius: 20%;">

                    <!-- Search bar below the image -->
                    <input type="text" id="searchBarPerson" class="search-bar" placeholder="Search..." onkeyup="searchPersonData()">

                    <!-- Div for search results -->
                    <div class="search-results" id="searchPersonResults">
                        <!-- Search results will appear here -->
                    </div>

                    <!-- Change button instead of Add button -->
                    <button class="btn" onclick="changeSelectedImage()">Change</button>
                </div>
        
                <!-- Recommendations Tab -->
                <div id="Recommendations" class="tab-content active">
                    <input type="text" id="searchBar" class="search-bar" placeholder="Search..." onkeyup="searchData()">
                    <div class="search-results" id="searchResults">
                        <!-- Search results will appear here -->
                    </div>
                    <button class="btn" onclick="addSelectedImage()">Add</button>
                    <div id="addedContent" class="added-content">
                        <!-- Added content will appear here -->
                    </div>
                    <button class="btn" onclick="removeSelectedImage()">Remove</button>
                </div>
            </div>`;
            }
            loadAddedItems();
        }
    });
});

async function loadAddedItems() {
    const linkMovie = "https://api.themoviedb.org/3/movie/";
    const linkTVSHOW = "https://api.themoviedb.org/3/tv/";
    const apiKeyActor = "?api_key=***REMOVED***";
    const link = "https://api.themoviedb.org/3/person/";
    const img = 'https://image.tmdb.org/t/p/w500/';
    try {
        const doc = await db.collection("Admin").doc("recommendations").get();
        const doc2 = await db.collection("Admin").doc("monthlyPerson").get();
        if (doc.exists) {
            const data = doc.data();
            const addedContentDiv = document.getElementById('addedContent');

            for (const itemId in data) {
                if (data[itemId] === "person") {
                    const response = await fetch(`${link}${itemId}${apiKeyActor}`);
                    if (response.ok) {
                        const itemData = await response.json();
                        if (itemData.profile_path) {
                            const imgElement = document.createElement('img');
                            imgElement.src = `${img}${itemData.profile_path}`;
                            imgElement.classList.add('result-img');
                            imgElement.classList.add('added-img');
                            imgElement.setAttribute('data-id', itemId.split("-")[0]);
                            imgElement.setAttribute('data-name', itemId.split("-")[1]);
                            imgElement.setAttribute('data-type', "person");
                            imgElement.addEventListener('click', function () {
                                const allAddedImages = document.querySelectorAll('.added-img');
                                allAddedImages.forEach(img => img.classList.remove('selected'));
                                imgElement.classList.add('selected');
                            });
                            addedContentDiv.appendChild(imgElement);
                        }
                    }
                } else if (data[itemId] === "movie") {
                    const response = await fetch(`${linkMovie}${itemId}${apiKeyActor}`);
                    if (response.ok) {
                        const itemData = await response.json();
                        if (itemData.poster_path) {
                            const imgElement = document.createElement('img');
                            imgElement.src = `${img}${itemData.poster_path}`;
                            imgElement.classList.add('result-img');
                            imgElement.classList.add('added-img');
                            imgElement.setAttribute('data-id', itemId.split("-")[0]);
                            imgElement.setAttribute('data-name', itemId.split("-")[1]);
                            imgElement.setAttribute('data-type', "movie");
                            imgElement.addEventListener('click', function () {
                                const allAddedImages = document.querySelectorAll('.added-img');
                                allAddedImages.forEach(img => img.classList.remove('selected'));
                                imgElement.classList.add('selected');
                            });
                            addedContentDiv.appendChild(imgElement);
                        }
                    }
                } else {
                    const response = await fetch(`${linkTVSHOW}${itemId}${apiKeyActor}`);
                    if (response.ok) {
                        const itemData = await response.json();
                        if (itemData.poster_path) {
                            const imgElement = document.createElement('img');
                            imgElement.src = `${img}${itemData.poster_path}`;
                            imgElement.classList.add('result-img');
                            imgElement.classList.add('added-img');
                            imgElement.setAttribute('data-id', itemId.split("-")[0]);
                            imgElement.setAttribute('data-name', itemId.split("-")[1]);
                            imgElement.setAttribute('data-type', "tv");
                            imgElement.addEventListener('click', function () {
                                const allAddedImages = document.querySelectorAll('.added-img');
                                allAddedImages.forEach(img => img.classList.remove('selected'));
                                imgElement.classList.add('selected');
                            });
                            addedContentDiv.appendChild(imgElement);
                        }
                    }
                }
            }
        }
        if (doc2.exists) {
            const data = doc2.data();
            const mainImage = document.querySelector('#Actor img');
            for (const itemId in data) {
                const response = await fetch(`${link}${itemId}${apiKeyActor}`);
                if (response.ok) {
                    const itemData = await response.json();
                    if (itemData.profile_path) {
                        mainImage.src = `${img}${itemData.profile_path}`;
                    }
                }
            }
        }
    } catch (error) {
        console.error("Error fetching items from Firestore: ", error);
    }
}