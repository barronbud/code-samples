(function() {
    /*
    This handles the overlay and loading icon when any $http call happens
    */
    angular.module('allocations.core').directive('loadingWidget', function () {
        return {
            restrict: "A",
            link: function (scope, element) {
                // hide the element initially
                element.hide();

                scope.$on("loader_show", function () {
                    element.show();
                });

                scope.$on("loader_hide", function () {
                    element.hide();
                    //$('[data-rel="tooltip"]').tooltip();
                    $('[data-toggle="popover"]').popover({
                        trigger:'hover',
                        html:true
                    });
                });
            }
        };
    });

    /* This is for telling the host page the size of the iframe as things change */
    angular.module('allocations.core').directive('height', ['$window', function ($window) {
        return {
            restrict: "C",
            link: function (scope, element) {
                //some ajax event finished lets update size
                scope.$on("loader_hide", function () {
                    $.iframeEmit({command:'resize'});
                });

                // a datatable has finished redrawing, resize the tab
                scope.$on("datatable_redrawn", function() {
                    $.iframeEmit({command:'resize'});
                });
            }
        };
    }]);

    /*
    This is for the feedback messages in boxes.
    usage: <feedbackmsg message="" messagetype=""></feedbackmsg>
    */
    angular.module('allocations.core').directive('feedbackmsg', ['$timeout', '$compile', function ($timeout, $compile) {
        return {
            restrict: "E",
            scope:{
                message: "=",
                messagetype: "="
            },
            link: function (scope, element, attrs, ctrl) {

                if(angular.isDefined(scope.messagetype))
                {
                    if(scope.messagetype.length <= 0)
                    {
                        scope.messagetype = "alert-success";
                    }
                } else {
                    scope.messagetype = "alert-success";
                }

                scope.cleanup = function() {
                    scope.message = "";
                }

                scope.$watch("message", function(newVal, oldVal) {
                    //if old message was blank
                    if( !angular.isDefined(oldVal) || (angular.isDefined(oldVal) && oldVal.length <= 0) ) {

                        //if new message is not blank
                        if(angular.isDefined(newVal) && newVal.length > 0)
                        {
                            $timeout(scope.cleanup, 5000);
                        }
                    }
                });
            },
            template:'<div class="alert alert-block {{messagetype}}" ng-show="message.length"><button data-dismiss="alert" class="close" type="button"><i class="fa fa-remove"></i></button>{{message}}</div>',
            replace:true
        };
    }]);

    angular.module('allocations.core').directive('currency', ['$filter', function ($filter) {
        return {
            require: 'ngModel',
            link: function(elem, $scope, attrs, ngModel){
                ngModel.$formatters.push(function(val){
                    return $filter('number')(val, 2);
                });
                ngModel.$parsers.push(function(val){
                    return val.replace(/[^0-9.]/g, '')
                });
            }
        }
    }]);

    angular.module('allocations.core').directive('timestamp', ['$filter', function ($filter) {
        return {
            require: 'ngModel',
            link: function(elem, $scope, attrs, ngModel){
                ngModel.$formatters.push(function(val){
                    return $filter('cfdate')(val, 'MM/dd/yyyy', 'UTC');
                });
                ngModel.$parsers.push(function(val){
                    return val;
                });
            }
        }
    }]);
})();
