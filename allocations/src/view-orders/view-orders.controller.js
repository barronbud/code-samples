(function() {
    angular
        .module('allocations.view-orders')
        .controller('ViewOrdersController', ViewOrdersController);

    function ViewOrdersController($scope, $rootScope) {
        var vm = this;

        // functions
        vm.previous = previous;
        vm.next = next;

        function previous() {
            $('#allocations-wizard').wizard('selectedItem', {step: 2});
        };

        function next() {
            $('#allocations-wizard').wizard('selectedItem', {step: 4});
        };
    }
})();
