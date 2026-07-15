(function() {
    angular.module('allocations.core').filter('cfdate', ['$filter', function($filter) {
    	return function(input, format, timezone) {
    		var date = "";
    		if(!angular.isDefined(format)) {
    			format = 'mediumDate';
    		}
    		if(angular.isDefined(input))
    		{
    			date = input;
    			date = date.replace('{','');
    			date = date.replace('}','');
    			date = date.replace('ts','');
    			date = date.replace(/'/g,'');
    			date = date.trim();
    		}
    		//try format date as ISO 8601 UTC for date filter e.g 2015-03-23T14:06:38Z
    		date = date.split(' ').join('T');
    		if (date.length > 0) {
                date = date + "Z";
            }
    		var dt = new Date(date);
    		var unixtime = dt.getTime()/1000;
    		if(angular.isDefined(timezone)) {
    			return $filter('date')(date, format, timezone);
    		} else {
    			return $filter('date')(date, format);
    		}
    	};
    }]);

    angular.module('allocations.core').filter('unique', function() {
       return function(collection, keyname) {
          var output = [],
              keys = [];

          angular.forEach(collection, function(item) {
              var key = item[keyname];
              if(keys.indexOf(key) === -1) {
                  keys.push(key);
                  output.push(item);
              }
          });

          return output;
       };
    });
})();
