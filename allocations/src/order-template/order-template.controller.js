(function() {
    angular
        .module('allocations.order-template')
        .controller('OrderTemplateController', OrderTemplateController);

    function OrderTemplateController($scope, $rootScope, allocationsModel) {
        var vm = this;

        // functions
        vm.previous = previous;
        vm.saveAndContinue = saveAndContinue;
        // data
        vm.goToNextStep = false;
        vm.goToPreviousStep = false;

        function previous() {
            vm.goToPreviousStep = true;
            $('#allocations-wizard').wizard('selectedItem', {step: 1});
        };

        function saveAndContinue() {
            vm.goToNextStep = true;
            $('#allocations-wizard').wizard('selectedItem', {step: 3});
            $rootScope.$broadcast('allocation_load_orders');
        };
    }
})();
