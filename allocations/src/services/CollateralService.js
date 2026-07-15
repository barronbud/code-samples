(function() {
    angular
        .module('allocations.core')
        .factory('collateralService', CollateralService);

    function CollateralService($http, collateralModel) {

    	var service = {
            getAppliedCollateral: getAppliedCollateral,
            getAvailableCollateral: getAvailableCollateral
        };
    	var urlBase = '/api/allocations';

        return service;

        function getAvailableCollateral(allocationID) {
            var data = {
                'allocationID': allocationID
            };
            return $http
                .get(urlBase + '?method=getAvailableCollateral', {params:data})
                .then(function(response) {
                    collateralModel.availableCollateral = response.data;
                })
        };

    	function getAppliedCollateral(allocationID) {
    		var data = {
                'allocationID': allocationID
            };
            return $http
                .get(urlBase + '?method=getAppliedCollateral', {params:data})
                .then(function(response) {
                    collateralModel.appliedCollateral = response.data;
                })
        };
    }
})();
