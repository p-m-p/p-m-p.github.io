const flip = document.querySelector("my-page-flip");

flip.dataset.activePage = 1;
// <my-page-flip data-active-page="1"></my-page-flip>
console.log(flip.dataset.activePage);
// "1" (string)
