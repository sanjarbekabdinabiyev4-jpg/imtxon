let ism = document.querySelector(".inpName")
let parol = document.querySelector(".inpParol")
let send = document.querySelector("#sendUser")
let closeLoading = document.querySelector(".loading_close")

let modal = document.querySelector(".modal")
let modalTitle = document.querySelector(".modal-title")
let modalText = document.querySelector(".modal-text")
let modalIcon = document.querySelector(".modal-icon")
let modalClose = document.querySelector(".modal-close")

function showModal(title, text, type = "error"){
    modalTitle.textContent = title;
    modalText.textContent = text;

    modalIcon.classList.remove("success", "error", "admin")
    modalIcon.classList.add(type)
    modalIcon.textContent = type === "success" ? "✓" : type === "admin" ? "★" : "!";

    modal.classList.add("active")
}
function hideModal(){
    modal.classList.remove("active")
}
modalClose.addEventListener("click", hideModal)
modal.addEventListener("click", (e) => {
    if (e.target === modal) hideModal();
})

send.addEventListener("click",(e)=>{
    e.preventDefault()
    let user = {
        username:ism.value.toLowerCase().trim(),
        password:parol.value.trim()
    }
    if (!user.username || !user.password){
        showModal("Xatolik", "Iltimos barcha maydonlarni to'ldiring", "error")
        return;
    }
    console.log(user);
    fetch('https://dummyjson.com/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(user)
})
.then(res => res.json())
.then(data=>{
    if(data.accessToken){
        alert("Siz tizimga kirdigiz")
        localStorage.setItem("user",JSON.stringify(user))
        setTimeout(()=>{
            window.location.href = "../html/index.html"
        },1500)
    }
    else if(user.username.toLowerCase().trim() === "Sanjarbek".toLowerCase().trim() && user.password === "Sanjarbek09"){
        localStorage.setItem("admin",JSON.stringify(user))

        window.location.href = "../html/admin.html"
    }
    else{
        alert("Qandaydur xatolik bor")
    }

})
})
