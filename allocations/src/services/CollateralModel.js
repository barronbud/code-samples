(function() {
    angular
        .module('allocations.core')
        .factory('collateralModel', CollateralModel);

    function CollateralModel($q)
    {
    	var model = {
            appliedCollateral: [],
            availableCollateral: []
        };

        return model;

    }
})();
