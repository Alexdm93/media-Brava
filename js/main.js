var site_url = "https://media.templet.io";
var url = site_url + "/api/getImagesAddin/";
var max_page = 20;
var query, filter;
var _category = _preset = _date = _tags = _filter = _view = _page = 0;

$(function() {
    var init = function(){
        getCategory();
        //getImages();
        //getPreset();
        //typeView();
        clearPage();
        
        $('.js-select2').select2();
    };

    var getImages = function(){
                
        var _data;
        _category = $(this).attr('data-category');
        _preset   = $(this).attr('data-preset');
        _date     = $(this).attr('data-date');
        _tags     = $(this).attr('data-tags');
        _view     = $(this).attr('data-tags');
        _page     = 1;

        if(_category === undefined || _category == ""){ _category = "0";}
        if(_preset === undefined || _preset == ""){ _preset = "0"; }
        if(_date === undefined || _date == ""){ _date = "0"; }
        if(_tags === undefined || _tags == ""){ _tags = "0"; }
        if(_view === undefined || _view == ""){ _view = "0"; }
        if(_page === undefined || _page == ""){ _page = "1"; }

        if(_category == 0){
            //Hide Pagination
            $(".pagination").removeClass('d-block');
            $(".pagination").hide();

            return false;
        }

        var _url = url + _category +'/'+ _preset +'/'+_date +'/'+_tags+'/'+_view+'/'+_page;
        query = _url;

        $.ajax({
            method : 'GET',
            url    : _url,
            data   : _data,
            success : function(response){
                showImages(response);
                regeneratePages(response);
            },

            error   : function(response){
                console.error(response);
            },
            complete : function(){
                $('.page-loader').fadeOut('slow');
            }
        });
    }

    var typeView = function(){

        $('.nav-link').each(function(){
            $(this).on('click', function(event){

                var value = $(this).data('view');
                _view = value;

                _page = 1;

                if(_category == 0){
                    return false;
                }
                sendQuery();
            });
        });
    }

    init();

});

var showImages = function(response){

    var _item, _image, _value;
    var data = jQuery.parseJSON(response);
    data = data[0]['data'];
    var len = data.length;
    var imgList = [];
    
    for(var i=0; i<len; i++){
        imgList.push({
            image_id:   data[i]['image_id'], 
            image_path: data[i]['image_path'], 
            preset:     data[i]['preset'], 
            category:   data[i]['category'], 
            tags:       data[i]['tags'],
        });
    }

    switch(parseInt(_view)){
        case 0:
            viewGrid(imgList);
        break;

        case 1:
            viewThumbnails(imgList);
        break;
    }

}

var viewGrid = function(imgList) {

    var images = '';
    var nextIMG = [];
    var container = ".container-pictures";
    len = imgList.length;

    $(container).empty();

    for (i = 0; i < len; i++) {
        if(imgList[i]['preset'] == "1920x540"){
            images = '<div class="item-box col-12" data-index="'+i+'">';
            images += '<img imgWidth="1920" class="image-item img-fluid" src="'+imgList[i]['image_path']+'">';
            images += '</div>';
            $(container).append(images);
            //$(".container-pictures").append('<img style="width:100%" class="image_item col-12" index="' + i + '" src="'+imgList[i]['image_path']+'">');
        }
        if(imgList[i]['preset'] == "1920x1080"){
            if(nextIMG.length!=0){
                if(nextIMG[0].match.indexOf("1920x1080")==-1){
                    //$(".container-pictures").append('<img style="width:66.7%" class="image_item col-8" index="' + i + '" src="'+imgList[i]['image_path']+'">');
                    images = '<div class="item-box col-8" data-index="'+i+'">';
                    images += '<img imgWidth="1920" class="image-item img-fluid" src="'+imgList[i]['image_path']+'">';
                    images += '</div>';
                    $(container).append(images);
                    nextIMG.push({ match: "960x1080", position: i });
                }
                else{
                    //$(".image_item[index="+nextIMG[0].position+"]").after('<img style="width:66.7%" class="image_item col-8" index="' + i + '" src="'+imgList[i]['image_path']+'">');
                    images = '<div class="item-box col-8" data-index="'+i+'">';
                    images += '<img imgWidth="1920" class="image-item img-fluid" src="'+imgList[i]['image_path']+'">';
                    images += '</div>';
                    $(".item-box[data-index="+nextIMG[0].position+"]").after(images);
                    nextIMG.splice(0, 1);
                }
            }
            else{
                //$(".container-pictures").append('<img style="width:66.7%" class="image_item col-8" index="' + i + '" src="'+imgList[i]['image_path']+'">');
                images = '<div class="item-box col-8" data-index="'+i+'">';
                images += '<img imgWidth="1920" class="image-item img-fluid" src="'+imgList[i]['image_path']+'">';
                images += '</div>';
                $(container).append(images);
                nextIMG.push({ match: "960x1080", position: i });
            }
        }
        if(imgList[i]['preset'] == "960x1080"){
            if(nextIMG.length!=0){
                if(nextIMG[0].match.indexOf("960x1080")==-1){
                    //$(".container-pictures").append('<img style="width:33.3%" class="image_item col-4" index="' + i + '" src="'+imgList[i]['image_path']+'">');
                    images = '<div class="item-box col-4" data-index="'+i+'">';
                    images += '<img imgWidth="960" class="image-item img-fluid" src="'+imgList[i]['image_path']+'">';
                    images += '</div>';
                    $(container).append(images);
                    nextIMG.push({ match: "1920x1080,960x1080", position: i });
                }
                else{
                    //$(".image_item[index="+nextIMG[0].position+"]").after('<img style="width:33.3%" class="image_item col-4" index="' + i + '" src="'+imgList[i]['image_path']+'">');
                    images = '<div class="item-box col-4" data-index="'+i+'">';
                    images += '<img imgWidth="960" class="image-item img-fluid" src="'+imgList[i]['image_path']+'">';
                    images += '</div>';
                    $(".item-box[data-index="+nextIMG[0].position+"]").after(images);

                    if(imgList[nextIMG[0].position]=="960x1080" && imgList[nextIMG[0].position-1]!="960x1080"){
                        nextIMG.splice(0, 1);
                        nextIMG.push({ match: "960x1080", position: i });
                    }
                    else{nextIMG.splice(0, 1);}
                }
            }
            else{
                //$(".container-pictures").append('<img style="width:33.3%" class="image_item col-4" index="' + i + '" src="'+imgList[i]['image_path']+'">');
                images = '<div class="item-box col-4" data-index="'+i+'">';
                images += '<img imgWidth="960" class="image-item img-fluid" src="'+imgList[i]['image_path']+'">';
                images += '</div>';
                $(container).append(images);
                nextIMG.push({ match: "1920x1080,960x1080", position: i });
            }
        }       
    }

    for (j = 0; j < nextIMG.length; j++) {
        $(".item-box[data-index="+nextIMG[j].position+"]").css("width","100%");
    }
}

var viewThumbnails = function(imgList){
    var images = '';
    var nextIMG = [];
    var container = ".container-thumbnails";
    len = imgList.length;
    $(container).empty();

    for (i = 0; i < len; i++) {
        images += '<div class="item-box col-4 col-md-3 col-xl-2" data-index="'+i+'">';
        images += '<img imgWidth="150" class="image-item img-fluid" src="'+imgList[i]['image_path']+'">';
        images += '</div>';
    }

    $(container).append(images);

}

var regeneratePages = function(response){

    var container = ".pagination";

    var data = jQuery.parseJSON(response);
    var current_page = parseInt(data[0]['current']);
    var last_page = parseInt(data[0]['total']);

    $(container).find('.count-page .current-page').text(current_page);
    $(container).find('.count-page .last-page').text(last_page);

    if(last_page == 1 || last_page == 0){
        $(container).removeClass('d-block');
        $(container).hide();
    } else {
        $(container).addClass('d-block');
        $(container).show();
    }

    if(current_page == 1){
        $(container).find('.btn-previous').hide();
    } else {
        $(container).find('.btn-previous').show();
        $(container).find('.btn-previous').attr('data-page', current_page-1);
    }

    if(current_page == last_page){
        $(container).find('.btn-next').hide();
    } else {
        $(container).find('.btn-next').show();
        $(container).find('.btn-next').attr('data-page', current_page+1);
    }
}

var getCategory = function(){

    $('[data-toggle=drop-category]').each(function(){ 

        var _getData = "https://media.templet.io/api/getCategories";
        
        var selectCategory = $('[data-toggle=drop-category]');

        $.ajax({
            method : 'GET',
            url    : _getData,
            success : function(response){
                var data = jQuery.parseJSON(response)
                var len = data.length;

                // if(_category.length <= 1){
                //     $(selectCategory).append('<option value="0">All Categories</option>');
                // }
                for(var i=0; i<len; i++){
                    var id = data[i]['id'];
                    var category = data[i]['category'];
                    if(category === null){
                        id = 0;
                        category = 'Uncategorized';
                    }

                    if(_category.length > 1){
                        if(_category == category){
                            $(selectCategory).append('<option value="' + category + '">' + category + '</option>');
                        }
                    } else {
                        $(selectCategory).append('<option value="' + category + '">' + category + '</option>');
                    }
                }
            },

            error   : function(response){
                console.log(response);
            }
        });

        $(this).on('change', function(event){
            var value = $(this).val();

            if(value.length > 1){
                filterCategory(value);
                clearPreset();
                clearTag();
                getPreset();
                getTag();
            } else {
                clearPage();
            }
        });
    });
}

var getPreset = function(){

    $('[data-toggle=drop-preset]').each(function(){   

        var _getData = "https://media.templet.io/api/getPreset";
        
        _category = $('[data-toggle=drop-category]').val();
        if(_category.length > 1){
            _getData += "/"+_category;
        }
        
        var selectPreset = $('[data-toggle=drop-preset]');

        $(selectPreset).empty();

        $.ajax({
            method : 'GET',
            url    : _getData,
            success : function(response){
                
                var data = jQuery.parseJSON(response)
                var len = data.length;

                // if(_preset.length <= 1){
                //     $(selectPreset).append('<option value="0">All Presets</option>');
                // }
                $(selectPreset).append('<option value="0">Select Preset</option>');

                for(var i=0; i<len; i++){
                    var preset = data[i]['preset'];
                    var value  = ' ('+data[i]['value']+')';
                    var valuePreset = data[i]['value'];
                    if(preset === null){
                        preset = 'Original Size';
                        value = "";
                        valuePreset = 'original_size';
                    }
                    //if(valuePreset == '1920x540' || valuePreset == '960x1080' || valuePreset == '1920x1080'){
                        // if(_preset.length > 1){
                        //     if(_preset == valuePreset){
                        //         $(selectPreset).append('<option value="' + valuePreset + '" selected>' + preset + value+'</option>');        
                        //     }
                        // } else {
                            $(selectPreset).append('<option value="' + valuePreset + '">' + preset + value+'</option>');
                        //}
                    //}
                    
                }
            },

            error   : function(response){
                console.log(response);
            }
        });

        $(this).on('change', function(event){
            var value = $(this).val();
            filterPreset(value);
        });
    });
}

var getTag = function(){

    $('[data-toggle=drop-tags]').each(function(){   

        var _getData = "https://media.templet.io/api/getTags";
        
        _category = $('[data-toggle=drop-category]').val();
        if(_category.length > 1){
            _getData += "/"+_category;
        }
        
        var selectTag = $('[data-toggle=drop-tags]');

        $(selectTag).empty();

        $.ajax({
            method : 'GET',
            url    : _getData,
            success : function(response){
                
                var data = jQuery.parseJSON(response)
                var len = data.length;

                if(len > 0){
                    $(selectTag).append('<option value="0">Select Tag</option>');

                    for(var i=0; i<len; i++){
                        var tag = data[i];
                        $(selectTag).append('<option value="' + tag + '">'+tag+'</option>');
                    }
                } else {
                    $(selectTag).append('<option value="">No Tags Found</option>');
                }
            },

            error   : function(response){
                console.log(response);
            }
        });

        $(this).on('change', function(event){
            var value = $(this).val();
            filterTag(value);
        });
    });
}

var clearPage = function(){

    var selectPreset = $('[data-toggle=drop-preset]');
    $(selectPreset).empty();
    $(selectPreset).append('<option value="0" selected>First select category</option>');

    var selectTag = $('[data-toggle=drop-tags]');
    $(selectTag).empty();
    $(selectTag).append('<option value="0" selected>First select category</option>');

    $(".container-pictures").empty();

    $(".pagination").removeClass('d-block');
    $(".pagination").hide();
}

var clearPreset = function(){

    var selectPreset = $('[data-toggle=drop-preset]');
    $(selectPreset).empty();
    $(selectPreset).append('<option value="0" selected>First select category</option>');

    $(".container-pictures").empty();

    $(".pagination").removeClass('d-block');
    $(".pagination").hide();
}

var clearTag = function(){

    var selectTag = $('[data-toggle=drop-tags]');
    $(selectTag).empty();
    $(selectTag).append('<option value="0" selected>First select category</option>');

    $(".container-pictures").empty();

    $(".pagination").removeClass('d-block');
    $(".pagination").hide();
}

var filterCategory = function(value){

    _category = $('[data-toggle=drop-category]').val();
    
    if(_category == 'Uncategorized'){
        _category = '-1';
    }

    _page = 1;

    sendQuery();
};

var filterPreset = function(value){

    if(value.length == 0){
        _preset = 0;
    } else {
        _preset = value;    
    }

    _page = 1;
    sendQuery();
};

var filterTag = function(value){

    if(value.length == 0){
        _tags = 0;
    } else {
        _tags = value;    
    }

    _page = 1;
    sendQuery();
};

var sendQuery = function(){

    if(_view === undefined){
        _view = 0;
    }

    page = _page;
    var _url = url + _category +'/'+ _preset +'/'+_date +'/'+_tags+'/'+_view+'/'+page;
    query = _url;
    
    var _data;
    $.ajax({
        method : 'GET',
        url    : query,
        data   : _data,
        async  : true,
        success : function(response){
            showImages(response);
            regeneratePages(response);
        },

        error   : function(response){
            console.log(response);
        }
    });
}

$('.page-nav').click(function(){
    
    var aux_page = $(this).attr('data-page');
    _page = aux_page;
    
    if(_page === undefined){
        _page = 1;
    }
    sendQuery();
});