(function() {
    angular
        .module('allocations.order-template')
        .controller('CollateralController', CollateralController);

    function CollateralController($scope, $rootScope, allocationsService, allocationsModel,
        allocationItemModel, collateralService, collateralModel) {
        var vm = this;

        // functions
        vm.applyCollateral = applyCollateral;
        // data
        vm.availableCollateral = [];
        vm.itemData = allocationItemModel;
        vm.selectedCollateral = [];

        $scope.$on('allocation_template_updated', function(e, args) {
            collateralService
                .getAvailableCollateral(args.allocationID)
                .then(function() {
                    vm.availableCollateral = collateralModel.availableCollateral;
                });
        });

        function applyCollateral() {
            var allocationID = allocationsModel.currentallocation.allocationid;

            allocationsService
                .applyCollateral(allocationID, vm.selectedCollateral)
                .then(function() {
                    vm.selectedCollateral = [];
                    $rootScope.$broadcast('allocation_template_updated', {allocationID: allocationID});
                });
        };

    }
})();
