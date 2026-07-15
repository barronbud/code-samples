(function() {
    angular
        .module('allocations.create-allocation')
        .controller('CreateAllocationController', CreateAllocationController);

    function CreateAllocationController($scope, $rootScope, $q, $window,
        allocationsService, allocationsModel, allocationMemberTypeService,
        allocationMemberTypeModel, memberTypeModel) {

        var vm = this;

        // functions
        vm.save = save;
        vm.saveAndContinue = saveAndContinue;
        vm.addShipDate = addShipDate;
        vm.removeShipDate = removeShipDate;
        vm.updateChargeValues = updateChargeValues;
        vm.updateCheckoutValues = updateCheckoutValues;
        vm.handleMemberTypeChange = handleMemberTypeChange;
        vm.validateShippingOption = validateShippingOption;
        // data
        vm.allocation = {};
        vm.allocationMemberTypes = [];
        vm.memberTypes = [];
        vm.futureshipdate = "";

        $scope.$on('member_types_loaded', function(e, args) {
            vm.memberTypes = memberTypeModel.membertypes;
        });

        // check whether this is a create or edit operation
        if ($window.allocationid.length === 0) {
            vm.allocation = allocationsModel.currentallocation;
        } else {
            allocationsService.getAllocation(window.allocationid).then(function() {
                vm.allocation = allocationsModel.currentallocation;

                allocationMemberTypeService.getMemberTypesForAllocation(window.allocationid).then(function() {
                    vm.allocationMemberTypes = allocationMemberTypeModel.currentmembertypes;
                });

                $rootScope.$broadcast('allocation_data_loaded');
            });
        }

        function save(isFormValid, continueToNextStep) {
            const startDateParts = vm.allocation.startdate.split("'");
            const startDate = startDateParts.length > 1 ? new Date(startDateParts[1]) : new Date(startDateParts[0]);
            const endDateParts = vm.allocation.enddate.split("'");
            const endDate = endDateParts.length > 1 ? new Date(endDateParts[1]) : new Date(endDateParts[0]);

            if (endDate <= startDate) {
                bootbox.alert("End Date must be after start date in order to save the allocation.");
                $.iframeEmit({command:'scrollwindowTop'});
                return false;
            }

            if (! vm.allocation.isshipsimmediately && ! vm.allocation.futureshipdates.length) {
                bootbox.alert("At least one future ship date must be entered if not shipping immediately");
                $.iframeEmit({command:'scrollwindowTop'});
                return false;
            }

            if (isFormValid) {
                allocationsService.saveGeneralSettings(
                    vm.allocation,
                    vm.allocationMemberTypes
                ).then(function() {
                    if (vm.allocation.allocationid.length === 0) {
                        // rename the current tab in tab manager
                        $.iframeEmit({
                            command: 'renameActiveTab',
                            tab: {
                                name: 'Edit Allocation: ' + vm.allocation.name
                            }
                        });
                    }

                    vm.allocation = allocationsModel.currentallocation;

                    allocationMemberTypeService.getMemberTypesForAllocation(vm.allocation.allocationid).then(function() {
                        vm.allocationMemberTypes = allocationMemberTypeModel.currentmembertypes;
                    });

                    if (vm.futureshipdate.length > 0) {
                        addShipDate(vm.futureshipdate);
                    }

                    if (typeof continueToNextStep !== 'undefined' && continueToNextStep) {
                        $('#allocations-wizard').wizard('selectedItem', {step: 2});

                        $rootScope.$broadcast(
                            'allocation_template_updated',
                            {allocationID: allocationsModel.currentallocation.allocationid}
                        );
                    } else {
                        // reload iframe tab if saving for first time
                        var srcForTab = window.frameElement.src.toLowerCase();
                        var locationOfID = srcForTab.indexOf('allocationid=');

                        if (locationOfID > 0 && srcForTab.length - locationOfID === 13) {
                            // replace allocationid in iframe URL with new value (fix reloading icon)
                            var savedAllocationURL = srcForTab.substr(0, srcForTab.indexOf("allocationid=")) + "AllocationID=" + vm.allocation.allocationid;
                            // reload the iframe
                            window.frameElement.src = savedAllocationURL;
                        }
                    }
                });
            }
        };

        function saveAndContinue(isFormValid) {
            if (isFormValid) {
                save(isFormValid, true);
            }
        };

        function addShipDate(shipDate) {
            allocationsService
                .addShipDate(shipDate, allocationsModel.currentallocation.allocationid)
                .then(function() {
                    vm.allocation.shipdate = shipDate;
                    // clear input field on form
                    vm.futureshipdate = '';

                    save(true, false);
                });
        };

        function removeShipDate(shipDateID) {
            allocationsService
                .removeShipDate(shipDateID, allocationsModel.currentallocation.allocationid)
                .then(function() {
                    var futureDates = allocationsModel.currentallocation.futureshipdates;

                    // if there are no more future dates, reset shipping
                    if (futureDates.length === 0) {
                        vm.allocation.shipdate = '';
                        vm.allocation.isshipsimmediately = true;
                    } else {
                        vm.allocation.shipdate = futureDates[futureDates.length - 1].date;
                    }

                    save(true, false);
                });
        };

        function updateChargeValues() {
            switch (vm.allocation.chargetype) {
                case 'chargenone':
                    vm.allocation.isdelayproductcharge = true;
                    vm.allocation.isdelayshippingcharge = true;
                    vm.allocation.isdeposit = false;
                    break;
                case 'chargedeposit':
                    vm.allocation.isdelayproductcharge = false;
                    vm.allocation.isdelayshippingcharge = false;
                    vm.allocation.isdeposit = true;
                    break;
                case 'chargeproducts':
                    vm.allocation.isdelayproductcharge = false;
                    vm.allocation.isdelayshippingcharge = true;
                    vm.allocation.isdeposit = false;
                    break;
                default:
                    vm.allocation.isdelayproductcharge = false;
                    vm.allocation.isdelayshippingcharge = false;
                    vm.allocation.isdeposit = false;
                    break;
            }

        };

        function updateCheckoutValues() {
            vm.allocation.issinglepurchasechance = (vm.allocation.checkouttype === 'multiple') ? false : true;
        };

        function handleMemberTypeChange(memberTypeID) {
            var indexOfMemberType = allocationMemberTypeModel.currentmembertypes.indexOf(memberTypeID);

            if (indexOfMemberType >= 0) {
                allocationMemberTypeModel.currentmembertypes.splice(indexOfMemberType, 1);
            } else {
                allocationMemberTypeModel.currentmembertypes.push(memberTypeID);
            }

            vm.allocationMemberTypes = allocationMemberTypeModel.currentmembertypes;
        };

        function validateShippingOption() {
            if (vm.allocation.isshipsimmediately && vm.allocation.futureshipdates.length > 0) {
                bootbox.confirm(
                    'Enabling "ship immediately" will remove all future ship dates. Do you want to continue?',
                    function(isContinue) {
                        // use $apply so the view model is updated properly (bootbox causes new "cycle")
                        $scope.$apply(function() {
                            if (isContinue) {
                                angular.forEach(vm.allocation.futureshipdates, function(value, key, obj) {
                                    removeShipDate(value.futureshipdateid);
                                });

                                vm.allocation.isshipsimmediately = true;
                                vm.allocation.shipdate = '';
                                vm.allocation.chargetype = 'chargeall';
                                updateChargeValues();

                                save(true, false);
                            } else {
                                vm.allocation.isshipsimmediately = false;
                            }
                        });
                    }
                );
            } else if (vm.allocation.isshipsimmediately) {
                vm.allocation.chargetype = 'chargeall';
                updateChargeValues();
            }
        };
    }
})();
