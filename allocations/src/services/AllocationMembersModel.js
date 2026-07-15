(function() {
    angular
        .module('allocations.core')
        .factory('allocationMembersModel', AllocationMembersModel);

    function AllocationMembersModel($q) {

        var model = {
            membersWithOrders: [],
            membersWithoutOrders: []
        };

        return model;

    }
})();
