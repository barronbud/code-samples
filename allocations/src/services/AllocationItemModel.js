(function() {
    angular
        .module('allocations.core')
        .factory('allocationItemModel', AllocationItemModel);

    function AllocationItemModel($q) {

        var model = {
            products: []
        };

        return model;

    }
})();
