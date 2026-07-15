(function() {
    angular
        .module('allocations.core')
        .factory('allocationMemberTypeService', AllocationMemberTypeService);

    function AllocationMemberTypeService($http, allocationMemberTypeModel) {

    	var service = {
            getMemberTypesForAllocation: getMemberTypesForAllocation
        };
    	var urlBase = '/api/allocations';

        return service;

        function getMemberTypesForAllocation(allocationID) {
            var data = {'allocationID': allocationID};

            return $http
                .get(urlBase + '?method=getMemberTypesForAllocation', {params:data})
                .then(function(response) {
                    allocationMemberTypeModel.currentmembertypes = response.data.split(',');
                });
        };
    }
})();
