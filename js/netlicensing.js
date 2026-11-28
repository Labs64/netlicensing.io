$(document).ready(function() {

  var $filterType = $('#filterOptions li.active a').attr('class');
  var $holder = $('ul.NL_licensing_models');
  var $data = $holder.clone();

    $('#filterOptions li a').click(function(e) {
        $('#filterOptions li').removeClass('active');
        $('#filterOptions li a').attr('aria-pressed', 'false');
        var $filterType = $(this).attr('id');
        $(this).attr('aria-pressed', 'true').parent().addClass('active');

        if ($filterType == 'all') {
            var $filteredData = $data.find('li');
        }
        else {
            var $filteredData = $data.find('li[data-type~=' + $filterType  + ']');
        }

        var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        $holder.quicksand($filteredData, {
            duration: still ? 0 : 500,
            easing: 'easeInOutQuad'
        }, function () {
            // The shuffle pins the list's size in pixels; release it so resizing and rotating reflow.
            $holder.css({height: '', width: ''});
        });
        return false;
    }).on('keydown', function (e) {
        if (e.key === ' ') {
            e.preventDefault();
            this.click();
        }
    });
});

$("a#load-features").on("click", function () {
    var $this = $(this);
    var $content = $this.parent().prev("div.content");
    var expand = $this.attr("aria-expanded") !== "true";

    if (expand) {
        $content.stop(true, true).hide().removeClass("hideContent").addClass("showContent").slideDown(400);
    } else {
        $content.stop(true, true).slideUp(400, function () {
            $content.removeClass("showContent").addClass("hideContent").css("display", "");
        });
    }

    $this.attr("aria-expanded", expand).text(expand ? "Show fewer features" : "Show more features");

    // The address follows what is on screen, without adding history entries that Back couldn't undo.
    window.history.replaceState(null, "", expand ? "/features-all/" : "/features/");

    return false;
});
