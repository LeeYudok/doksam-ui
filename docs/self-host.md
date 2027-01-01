# self-host (폐쇄망)

화면이 보여 주고 복사하는 설치 명령은 접속한 주소를 쓴다(`components/registry-text.tsx`).

`/r/*.json` 의 `registryDependencies` 는 `https://ui.doksam.com/r/…` 로 굳어 있다. 그 주소에 닿지 않는 곳이라면 앞단 웹서버에서 바꾼다. nginx 예:

```nginx
location ^~ /r/ {
    sub_filter "https://ui.doksam.com/r/" "$scheme://$http_host/r/";
    sub_filter_once off;
    sub_filter_types application/json;
}
```

HTML 과 RSC(`*.txt`) 응답에는 걸지 않는다. 길이가 적힌 데이터라 치환하면 깨진다. `llms.txt` 는 걸어도 된다.
