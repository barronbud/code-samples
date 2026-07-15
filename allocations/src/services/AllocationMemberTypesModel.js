(function() {
    angular
        .module('allocations.core')
        .factory('allocationMemberTypeModel', AllocationMemberTypeModel);

    function AllocationMemberTypeModel($q) {

        var model = {
            currentmembertypes: []
        };

        return model;

    }
})();
