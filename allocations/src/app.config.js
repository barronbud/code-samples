(function() {
    angular
        .module('allocations.core')
        .factory('apiHTTPInterceptor', apiHTTPInterceptor);

    angular
        .module('allocations.core')
        .config(function ($httpProvider) {
            $httpProvider.interceptors.push('apiHTTPInterceptor');
        });


    //things to do on init
    angular
        .module('allocations.core')
        .run(initialTasks);

    function apiHTTPInterceptor($q, $rootScope) {
        var numLoadings = 0;

        return {
            // On request success
            request: function (config) {
                // check if the request is meant to be loaded in the foreground
                // if so, show the loader overlay (skip for possibly long requests)
                if ((config.method === 'GET' &&
                    config.params != undefined &&
                    config.params.loadInBackground == undefined) ||
                    (config.method === 'POST' &&
                     config.data.loadInBackground == undefined &&
                     ! config.data.loadInBackground)) {

                    // console.log(config); // Contains the data about the request before it is sent.
                    numLoadings++;
                    // Show loader
                    $rootScope.$broadcast("loader_show");
                }
                // Return the config or wrap it in a promise if blank.
                return config || $q.when(config);
            },

            // On request failure
            requestError: function (rejection) {
                // console.log(rejection); // Contains the data about the error on the request.

                // Return the promise rejection.
                return $q.reject(rejection);
            },

            // On response success
            response: function (response) {
                // console.log(response); // Contains the data from the response.
                if ((response.config.method === 'GET' &&
                    response.config.params != undefined &&
                    response.config.params.loadInBackground == undefined) ||
                    (response.config.method === 'POST' &&
                     response.config.data.loadInBackground == undefined &&
                     ! response.config.data.loadInBackground)) {
                    if ((--numLoadings) === 0) {
                            // Hide loader
                            $rootScope.$broadcast("loader_hide");
                    }
                }
                // Return the response or promise.
                return response || $q.when(response);
            },

            // On response failture
            responseError: function (rejection) {
                // console.log(rejection); // Contains the data about the error.
                if ((response.config.method === 'GET' &&
                    response.config.params != undefined &&
                    response.config.params.loadInBackground == undefined) ||
                    (response.config.method === 'POST' &&
                     response.config.data.loadInBackground == undefined &&
                     ! response.config.data.loadInBackground)) {
                    if (!(--numLoadings)) {
                            // Hide loader
                            $rootScope.$broadcast("loader_hide");
                    }
                }
                // Return the promise rejection.
                return $q.reject(rejection);
            }
        };
    }

    function initialTasks($window, $rootScope, wineryModel, memberTypeModel) {
        // on load get dropdown data upfront
        wineryModel.getWinery($window.wineryid);
        memberTypeModel.getMemberTypes().then(function() {
            $rootScope.$broadcast('member_types_loaded');
        });
    }
})();
