const cl = console.log
const ShowModalBtn = document.getElementById("showModalBtn");
const closeModal = [...document.querySelectorAll(".closeModal")];
const movieModal = document.getElementById("movieModal");
const backDrop = document.getElementById("backDrop");
const movieContainer = document.getElementById("movieContainer");
const movieForm = document.getElementById("movieForm");
const movieNameCntrl = document.getElementById("movieName");
const movieImgUrlCntrl = document.getElementById("movieImg");
const movieDescriptionCntrl = document.getElementById("movieDescription");
const movieRatingCntrl = document.getElementById("movieRating");
const addMovieBtn = document.getElementById("addMovieBtn");
const updateMovieBtn = document.getElementById("updateMovieBtn");
const loader = document.getElementById("loader")

let BASE_URL = `https://blog-task-43dea-default-rtdb.firebaseio.com`
let MOVIES_URL = `${BASE_URL}/movies.json`

function toggleSpinner(flag) {
    if (flag) {
        loader.classList.remove('d-none')
    } else {
        loader.classList.add('d-none')
    }
}

function snackBar(title, icon) {
    Swal.fire({
        title,
        icon,
        timer: 1000
    })
}

const setBadge = (rating) => {
    if (rating > 4) {
        return "badge-success";
    } else if (rating > 3 && rating <= 4) {
        return "badge-warning text-white";
    } else {
        return "badge-danger"
    }
}

function onModalToggle() {
    movieModal.classList.toggle("active");
    backDrop.classList.toggle("active");
    movieForm.reset();
    addMovieBtn.classList.remove("d-none")
    updateMovieBtn.classList.add("d-none")
}

function movieObjToArr(obj) {
    let moviesArr = []
    for (const key in obj) {
        obj[key].id = key
        moviesArr.unshift({ ...obj[key], id: key })
    }
    return moviesArr
}

const createMovieCards = (arr) => {
    let res = "";
    arr.forEach(movie => {
        res += `
          <div class="col-md-3 col-sm-6 mb-5">
            <div class="card movieCard text-white" id="${movie.id}">
                <div class="card-header">
                    <div class="row">
                        <div class="col-10">
                            <h2 class="m-0 text-capitalize">${movie.movieName}</h2>
                        </div>
                        <div class="col-2">
                            <h3 class="m-0">
                                <span class="badge ${setBadge(movie.movieRating)}">${movie.movieRating}</span>
                            </h3>
                        </div>
                    </div>
                </div>
                <div class="card-body p-0">
                    <figure>
                        <img src="${movie.movieImg}" alt="${movie.movieName}">
                        <figcaption>
                            <h5 class="m-0 text-capitalize">${movie.movieName}</h5>
                            <p>${movie.movieDescription}</p>
                        </figcaption>
                    </figure>
                </div>

                <div class="card-footer d-flex justify-content-between">
               <button class="btn btn-sm nfx-sec-btn text-white" onclick="onEdit(this)">EDIT</button>
               <button class="btn btn-sm nfx-pri-btn text-white" onclick="onRemove(this)">REMOVE</button>
                </div>
            </div>
        </div>
        `;
    })

    movieContainer.innerHTML = res;
}


async function makeApiCall(apiUrl, methodName, msgBody) {
    msgBody = msgBody ? JSON.stringify(msgBody) : null
    toggleSpinner(true)
    try {
        const res = await fetch(apiUrl, {
            method: methodName,
            body: msgBody,
            headers: {
                Auth: "Token From LS ",
                "Content-Type": "application/json"
            }
        });
        const data = await res.json();
        cl(data);
        if (!res.ok) {
            throw new Error(res.status || "Network error");
        }
        return data;
    } finally {
        toggleSpinner(false);
    }
}

(async function fetchAllMovies() {
    try {
        let data = await makeApiCall(MOVIES_URL, "GET", null)
        cl(data)
        let moviesArr = movieObjToArr(data)
        createMovieCards(moviesArr)
    }
    catch (err) {
        snackBar(err, "error")
    }
})()


async function onMovieAdd(eve) {
    try {
        eve.preventDefault()
        let movieObj = {
            movieName: movieNameCntrl.value,
            movieDescription: movieDescriptionCntrl.value,
            movieImg: movieImgUrlCntrl.value,
            movieRating: movieRatingCntrl.value
        }
        cl(movieObj)

        let data = await makeApiCall(MOVIES_URL, "POST", movieObj)
        cl(data)

        let col = document.createElement("div")
        col.className = "col-md-3 col-sm-6 mb-5"
        col.innerHTML = `
        <div class="card movieCard text-white" id="${movieObj.id}">
                <div class="card-header">
                    <div class="row">
                        <div class="col-10">
                            <h2 class="m-0 text-capitalize">${movieObj.movieName}</h2>
                        </div>
                        <div class="col-2">
                            <h3 class="m-0">
                                <span class="badge ${setBadge(movieObj.movieRating)}">${movieObj.movieRating}</span>
                            </h3>
                        </div>
                    </div>
                </div>
                <div class="card-body p-0">
                    <figure>
                        <img src="${movieObj.movieImg}" alt="${movieObj.movieName}">
                        <figcaption>
                            <h5 class="m-0 text-capitalize">${movieObj.movieName}</h5>
                            <p>${movieObj.movieDescription}</p>
                        </figcaption>
                    </figure>
                </div>

                <div class="card-footer d-flex justify-content-between">
               <button class="btn btn-sm nfx-sec-btn text-white" onclick="onEdit(this)">EDIT</button>
               <button class="btn btn-sm nfx-pri-btn text-white" onclick="onRemove(this)">REMOVE</button>
                </div>
            </div>
        
        `
        movieContainer.prepend(col)
        onModalToggle()
        snackBar(`Movie Card Created Successfully!!`, "success")

    } catch (err) {
        snackBar(`Something Went Wrong While Creating Movie Card!!`, "error")
    }
}


async function onRemove(ele) {
    try {
        let getConfirm = await Swal.fire({
            title: "Do you want to Remove Blog?",
            showCancelButton: true,
            confirmButtonText: "Remove",
            confirmButtonColor: "#e50914",
            cancelButtonColor: "#212529"
        })
        if (getConfirm.isConfirmed) {
            let REMOVE_ID = ele.closest(".card").id;
            let REMOVE_URL = `${BASE_URL}/movies/${REMOVE_ID}.json`;

            let res = await makeApiCall(REMOVE_URL, "DELETE", null)
            ele.closest(".card").parentElement.remove();
            snackBar(`Movie Card Removed Successfully!!`, "success")
        }

    } catch (err) {
        snackBar(`Movie Card Removed Successfully!!`, "error")
    }
}



async function onEdit(ele) {
    try {
        let EDIT_ID = ele.closest(".card").id
        localStorage.setItem("EDIT_ID", EDIT_ID)
        let EDIT_URL = `${BASE_URL}/movies/${EDIT_ID}.json`;

        let blog = await makeApiCall(EDIT_URL, "GET", null)
        cl(blog)
        onModalToggle()
        movieNameCntrl.value = blog.movieName
        movieDescriptionCntrl.value = blog.movieDescription
        movieImgUrlCntrl.value = blog.movieImg
        movieRatingCntrl.value = blog.movieRating

        updateMovieBtn.classList.remove("d-none");
        addMovieBtn.classList.add("d-none")

    } catch (err) {
        snackBar(err, "error")
    }

}

async function onMovieUpdate() {
    try {
        let UPDATE_ID = localStorage.getItem("EDIT_ID")
        let UPDATE_URL = `${BASE_URL}/movies/${UPDATE_ID}.json`;

        let UPDATE_OBJ = {
            movieName: movieNameCntrl.value,
            movieDescription: movieDescriptionCntrl.value,
            movieImg: movieImgUrlCntrl.value,
            movieRating: movieRatingCntrl.value,
            id: UPDATE_ID
        }

        let res = await makeApiCall(UPDATE_URL, "PATCH", UPDATE_OBJ)
        onModalToggle()

        let card = document.getElementById(UPDATE_ID);
        card.innerHTML = `
        <div class="card-header">
                    <div class="row">
                        <div class="col-10">
                            <h2 class="m-0 text-capitalize">${UPDATE_OBJ.movieName}</h2>
                        </div>
                        <div class="col-2">
                            <h3 class="m-0">
                                <span class="badge ${setBadge(UPDATE_OBJ.movieRating)}">${UPDATE_OBJ.movieRating}</span>
                            </h3>
                        </div>
                    </div>
                </div>
                <div class="card-body p-0">
                    <figure>
                        <img src="${UPDATE_OBJ.movieImg}" alt="${UPDATE_OBJ.movieName}">
                        <figcaption>
                            <h5 class="m-0 text-capitalize">${UPDATE_OBJ.movieName}</h5>
                            <p>${UPDATE_OBJ.movieDescription}</p>
                        </figcaption>
                    </figure>
                </div>

                <div class="card-footer d-flex justify-content-between">
               <button class="btn btn-sm nfx-sec-btn text-white" onclick="onEdit(this)">EDIT</button>
               <button class="btn btn-sm nfx-pri-btn text-white" onclick="onRemove(this)">REMOVE</button>
                </div>
        
        `;
        movieForm.reset()
        updateMovieBtn.classList.add("d-none");
        addMovieBtn.classList.remove("d-none")
        snackBar(`Movie Card Updated Successfully!!`, "success")
    } catch (err) {
        snackBar(`Something Went Wrong While Updating Movie Card!!`, "error")
    }
}













ShowModalBtn.addEventListener("click", onModalToggle);
movieForm.addEventListener("submit", onMovieAdd);
closeModal.forEach(btn => {
    btn.addEventListener("click", onModalToggle)
})
updateMovieBtn.addEventListener("click", onMovieUpdate)
