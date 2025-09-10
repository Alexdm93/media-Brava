<?php
	$imgName = $_GET['imgName'];
	//$imgName = 'Picture2.jpg';
    $callback ='mycallback';
 
    if(isset($_GET['mycallback']))
    {
        $callback = $_GET['mycallback'];
    }   
	$arr =array();
    $arr['src']= $imgName;
    $arr['base64'] = base64_encode(file_get_contents($imgName));


    echo $callback.'(' . json_encode($arr) . ')';
 
?>