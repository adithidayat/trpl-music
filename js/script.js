let allSongs = [];        // simpan semua hasil
let currentPage = 1;
let limit = 12;
let currentKeyword = "Lany";

//  searcj
function searchMusic() {
    $('#music-list').html('<div class="col text-center"><h5>Searching tunes...</h5></div>');

    $.ajax({
        url: 'https://itunes.apple.com/search',
        type: 'GET',
        dataType: 'jsonp',
        cache: false,
        data: {
            term: currentKeyword,
            entity: 'song',
            limit: 50 // mengambil banyak data sekaligus
        },
        success: function (result) {
            if (result.resultCount > 0) {
                allSongs = result.results; // simpan semua data
                currentPage = 1;
                renderSongs();
            } else {
                $('#music-list').html('<div class="col text-center"><h3>No music found!</h3></div>');
            }
        }
    });
}

//  render 
function renderSongs() {
    $('#music-list').html('');

    let start = (currentPage - 1) * limit;
    let end = start + limit;
    let songsToShow = allSongs.slice(start, end);

    $.each(songsToShow, function (i, data) {
        let highResCover = data.artworkUrl100.replace('100x100bb.jpg', '300x300bb.jpg');

        $('#music-list').append(`
            <div class="col-md-3 col-sm-6">
                <div class="card mb-4 shadow-sm">
                    <img src="${highResCover}" class="card-img-top">
                    <div class="card-body">
                        <h6 class="card-title text-truncate">${data.trackName}</h6>
                        <p class="text-muted text-truncate">${data.artistName}</p>
                        <button class="btn btn-outline-primary btn-sm btn-block see-detail" 
                            data-toggle="modal" data-target="#exampleModal" 
                            data-id="${data.trackId}">
                            Play Preview
                        </button>
                    </div>
                </div>
            </div>
        `);
    });

    updateButtons();
}

//  BUTTON pagination 
function updateButtons() {
    let totalPage = Math.ceil(allSongs.length / limit);

    if (currentPage === 1) {
        $('#prev-page').parent().addClass('disabled');
    } else {
        $('#prev-page').parent().removeClass('disabled');
    }

    if (currentPage >= totalPage) {
        $('#next-page').parent().addClass('disabled');
    } else {
        $('#next-page').parent().removeClass('disabled');
    }
}

//  Event
$(document).ready(function () {
    searchMusic();
});

// Search
function performNewSearch() {
    let input = $('#search-input').val();
    if (input !== "") {
        currentKeyword = input;
        searchMusic();
    }
}

$('#button-search').on('click', performNewSearch);

$('#search-input').on('keyup', function (e) {
    if (e.which === 13) performNewSearch();
});

// NEXT
$('#next-page').on('click', function (e) {
    e.preventDefault();
    let totalPage = Math.ceil(allSongs.length / limit);

    if (currentPage < totalPage) {
        currentPage++;
        renderSongs();
        window.scrollTo(0, 0);
    }
});

// PREV
$('#prev-page').on('click', function (e) {
    e.preventDefault();

    if (currentPage > 1) {
        currentPage--;
        renderSongs();
        window.scrollTo(0, 0);
    }
});

//  detail musik
$('#music-list').on('click', '.see-detail', function () {
    let trackId = $(this).data('id');

    $('.modal-body').html('<div class="text-center">Loading...</div>');

    $.ajax({
        url: 'https://itunes.apple.com/lookup',
        dataType: 'jsonp',
        data: { id: trackId },
        success: function (res) {
            let track = res.results[0];

            $('.modal-body').html(`
                <img src="${track.artworkUrl100.replace('100x100', '400x400')}" 
                     class="img-fluid mb-3">
                <h4>${track.trackName}</h4>
                <p>${track.artistName}</p>

                <audio controls class="w-100">
                    <source src="${track.previewUrl}">
                </audio>
            `);
        }
    });
});