(function() {
    angular
        .module('allocations.core')
        .factory('allocationMembersService', AllocationMembersService);

    function AllocationMembersService($http, allocationMembersModel) {

    	var service = {
            getMembersWithOrders: getMembersWithOrders,
            getMembersWithoutOrders: getMembersWithoutOrders
        };
    	var urlBase = '/api/allocations';

        return service;

        function getMembersWithOrders(allocationID) {
            var data = {
                'allocationID': allocationID,
                'loadInBackground': true
            };

            return $http
                .get(urlBase + '?method=getMembersWithOrders', {params:data})
                .then(function(response) {
                    allocationMembersModel.membersWithOrders = response.data;
                    return response.data;
                });
        };

        function getMembersWithoutOrders(allocationID) {
            var data = {
                'allocationID': allocationID,
                'loadInBackground': true
            };

            return $http
                .get(urlBase + '?method=getMembersWithoutOrders', {params:data})
                .then(function(response) {
                    allocationMembersModel.membersWithoutOrders = response.data;
                    return response.data;
                });
        };
    }
})();
