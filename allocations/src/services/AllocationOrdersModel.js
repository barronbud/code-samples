(function() {
    angular
        .module('allocations.core')
        .factory('allocationOrdersModel', AllocationOrdersModel);

    function AllocationOrdersModel($q)
    {
    	var model = {
            orders: []
        };

        return model;

    }
})();
