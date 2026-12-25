window.addEventListener("load", function () {
  const preloader = document.getElementById("preloader");
  if (!preloader) return;

  setTimeout(function () {
    preloader.classList.add("hide");
  }, 1200);
});
