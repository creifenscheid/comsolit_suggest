$(document).ready(function(){

  const typeaheadElementClass = '.typeahead';
  const typeaheadElement = $(typeaheadElementClass);
  const limit = 10;

  /**
   * Add container to make announcements for screen reader, e.g. number of suggestions
   */
  const announcementContainer = '<div id="comsolit-suggest-announcement" class="comsolit-suggest-announcement" aria-live="polite" aria-atomic="true" style="position: absolute; display: block; z-index: 666; top: 0; left: 0; padding: 25px; background-color:hotpink;"></div>';
  $('body').append(announcementContainer);

  const announcer = document.getElementById('comsolit-suggest-announcement');

  /**
   * Suggestion logic
   */
  const suggester = new Bloodhound({
    datumTokenizer: Bloodhound.tokenizers.obj.whitespace('value'),
    queryTokenizer: Bloodhound.tokenizers.whitespace,
    remote: {
      cache: 'false',
      url: typeaheadElement.data('suggest-url'),
      prepare: function(sword, settings) {
        settings.type = 'POST';
        settings.data = {
          tx_comsolitsuggest_suggest: {
            search: sword,
            method: 'suggest'
          }
        };
        return settings;
      },
      transport: function (ajaxOptions, onSuccess, onError) {
        ajaxOptions.dataType = "html";

        /**
         * clear announcer to get the announcement again,
         * even if it is the same as before
         * - otherwise there would be no content change and therefore no announcement
         */
        ajaxOptions.beforeSend = function() {
          announcer.innerHTML = '';
        };

        $.ajax(ajaxOptions).done(done).fail(fail);

        function done(data, textStatus, request) {
          setTimeout(() => {
            const results = JSON.parse(removeHTML(data));
            const numberOfResults = results.length > limit ? limit : results.length;
            announcer.innerHTML = numberOfResults + ' Vorschläge verfügbar.';
            onSuccess(results);
          }, 50);
        }

        function fail(request, textStatus, errorThrown) {
          onError(errorThrown);
        }
      }
    }
  });

  suggester.initialize();

  typeaheadElement.typeahead({
    hint: true,
    highlight: true,
    minLength: typeaheadElement.data('suggest-min-length') ?? 1,
  }, {
    limit: typeaheadElement.data('suggest-limit') ?? limit,
    displayKey: 'value',
    source: suggester.ttAdapter(),
  }).on('typeahead:selected', function(e){
      e.target.form.submit();
    });

  function removeHTML(input) {
    return input.replace(/<\/?[^>]+>/gi, '');
  }
});
