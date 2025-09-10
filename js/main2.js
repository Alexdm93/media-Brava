var site_url = "https://media.templet.io";
var url = site_url + "/api/getImagesAddin/";
var max_page = 20;
var query, filter;
var _category = "Brava"; // La categoría predeterminada
var _preset = 0; // Se inicializa en 0 para que traiga todos los presets
var _date = 0; // Se inicializa en 0 para que traiga todas las fechas
var _tags = 0; // Se inicializa en 0 para que traiga todos los tags
var _filter = 0;
var _view = 0; // Se inicializa en 0 para que use la vista de cuadrícula (grid)
var _page = 1; // La paginación comienza correctamente en la página 1

$(function() {
var init = function(){
    // Limpia la página y el contenedor de imágenes primero
    clearPage();
    
    // Luego, configura los filtros y envía la consulta para mostrar las imágenes
    getCategory();
    getPreset();
    getTag();
    sendQuery();
    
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
    var container = ".container-pictures";
    $(container).empty();

    // 1. Separar las imágenes por tamaño
    var fullWidthImages = []; // 12 columnas (1920x540)
    var twoThirdsImages = []; // 8 columnas (1920x1080)
    var oneThirdImages = [];  // 4 columnas (960x1080)

    for (var i = 0; i < imgList.length; i++) {
        var preset = imgList[i]['preset'];
        if (preset === "1920x540") {
            fullWidthImages.push(imgList[i]);
        } else if (preset === "1920x1080") {
            twoThirdsImages.push(imgList[i]);
        } else if (preset === "960x1080") {
            oneThirdImages.push(imgList[i]);
        }
    }

    // 2. Renderizar las imágenes de ancho completo (12 columnas)
    for (var i = 0; i < fullWidthImages.length; i++) {
        images += '<div class="item-box col-12">';
        images += '<img imgWidth="1920" class="image-item img-fluid" src="' + fullWidthImages[i]['image_path'] + '">';
        images += '</div>';
    }

    // 3. Renderizar las imágenes de 8 y 4 columnas en pares
    var i = 0;
    while (i < twoThirdsImages.length || i < oneThirdImages.length) {
        if (i < twoThirdsImages.length) {
            images += '<div class="item-box col-8">';
            images += '<img imgWidth="1920" class="image-item img-fluid" src="' + twoThirdsImages[i]['image_path'] + '">';
            images += '</div>';
        }
        if (i < oneThirdImages.length) {
            images += '<div class="item-box col-4">';
            images += '<img imgWidth="960" class="image-item img-fluid" src="' + oneThirdImages[i]['image_path'] + '">';
            images += '</div>';
        }
        i++;
    }

    $(container).append(images);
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

    // Aquí está el cambio clave para el botón "Previous"
    var prevBtn = $(container).find('.btn-previous');
    if(current_page > 1){
        prevBtn.show();
        prevBtn.attr('data-page', current_page - 1);
    } else {
        prevBtn.hide(); // Oculta el botón "Previous" si estamos en la primera página
    }

    // Y aquí el cambio clave para el botón "Next"
    var nextBtn = $(container).find('.btn-next');
    if(current_page < last_page){
        nextBtn.show();
        nextBtn.attr('data-page', current_page + 1);
    } else {
        nextBtn.hide(); // Oculta el botón "Next" si estamos en la última página
    }
}

var getCategory = function(){

    $('[data-toggle=drop-category]').each(function(){ 
        var _getData = "https://media.templet.io/api/getCategories";
        var selectCategory = $('[data-toggle=drop-category]');
        $(selectCategory).empty(); // Limpiar opciones existentes
        
        // Agregar la categoría predefinida como la única opción
        if(_category.length > 1){
            $(selectCategory).append('<option value="' + _category + '" selected>' + _category + '</option>');
        }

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
        
        // <-- Cambio importante aquí: Usar la variable global _category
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
                    $(selectPreset).append('<option value="' + valuePreset + '">' + preset + value+'</option>');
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
        
        // <-- Cambio importante aquí: Usar la variable global _category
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