from flask import Flask, request, jsonify
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from concurrent.futures import ThreadPoolExecutor, as_completed
import time

app = Flask(__name__)

def criar_chrome_options():
    chrome_options = Options()
    chrome_options.add_argument('--headless=new')
    chrome_options.add_argument('--no-sandbox')
    chrome_options.add_argument('--disable-dev-shm-usage')
    chrome_options.add_argument('--disable-gpu')
    chrome_options.add_argument('--disable-software-rasterizer')
    chrome_options.add_argument('--disable-extensions')
    chrome_options.add_argument('--disable-logging')
    chrome_options.add_argument('--disable-background-networking')
    chrome_options.add_argument('--disable-default-apps')
    chrome_options.add_argument('--disable-sync')
    chrome_options.add_argument('--disable-translate')
    chrome_options.add_argument('--hide-scrollbars')
    chrome_options.add_argument('--metrics-recording-only')
    chrome_options.add_argument('--mute-audio')
    chrome_options.add_argument('--no-first-run')
    chrome_options.add_argument('--safebrowsing-disable-auto-update')
    chrome_options.add_argument('--ignore-certificate-errors')
    chrome_options.add_argument('--disable-blink-features=AutomationControlled')
    chrome_options.add_experimental_option('excludeSwitches', ['enable-logging', 'enable-automation'])
    chrome_options.add_experimental_option('useAutomationExtension', False)
    chrome_options.page_load_strategy = 'eager'
    
    prefs = {
        'profile.default_content_setting_values': {
            'images': 2,
            'plugins': 2,
            'popups': 2,
            'geolocation': 2,
            'notifications': 2,
            'auto_select_certificate': 2,
            'fullscreen': 2,
            'mouselock': 2,
            'mixed_script': 2,
            'media_stream': 2,
            'media_stream_mic': 2,
            'media_stream_camera': 2,
            'protocol_handlers': 2,
            'ppapi_broker': 2,
            'automatic_downloads': 2,
            'midi_sysex': 2,
            'push_messaging': 2,
            'ssl_cert_decisions': 2,
            'metro_switch_to_desktop': 2,
            'protected_media_identifier': 2,
            'app_banner': 2,
            'site_engagement': 2,
            'durable_storage': 2
        }
    }
    chrome_options.add_experimental_option('prefs', prefs)
    
    return chrome_options

def realizar_login(index):
    inicio = time.time()
    resultado = {
        'index': index,
        'status': 'falha',
        'token': None,
        'mensagem': ''
    }
    
    driver = None
    try:
        chrome_options = criar_chrome_options()
        driver = webdriver.Chrome(options=chrome_options)
        driver.set_page_load_timeout(15)
        driver.implicitly_wait(5)
        
        driver.get('https://the-internet.herokuapp.com/login')
        
        username_field = WebDriverWait(driver, 8).until(
            EC.presence_of_element_located((By.ID, 'username'))
        )
        password_field = driver.find_element(By.ID, 'password')
        login_button = driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]')
        
        username_field.send_keys('tomsmith')
        password_field.send_keys('SuperSecretPassword!')
        login_button.click()
        
        WebDriverWait(driver, 8).until(
            EC.url_contains('/secure')
        )
        
        success_message = driver.find_element(By.CSS_SELECTOR, '.flash.success')
        
        if 'You logged into a secure area!' in success_message.text:
            resultado['status'] = 'sucesso'
            resultado['token'] = driver.current_url.split('/')[-1] or 'secure'
            resultado['mensagem'] = 'Login realizado com sucesso'
        
    except Exception as e:
        resultado['mensagem'] = str(e)[:100]
    finally:
        if driver:
            try:
                driver.quit()
            except:
                pass
    
    fim = time.time()
    resultado['tempo'] = round(fim - inicio, 2)
    
    return resultado

@app.route('/login', methods=['POST'])
def executar_logins():
    data = request.get_json()
    quantidade = data.get('quantidade', 1)
    
    if quantidade < 1 or quantidade > 100:
        return jsonify({'erro': 'Quantidade deve estar entre 1 e 100'}), 400
    
    inicio_total = time.time()
    
    max_workers = min(quantidade, 30)
    
    resultados = []
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = {executor.submit(realizar_login, i): i for i in range(1, quantidade + 1)}
        
        for future in as_completed(futures):
            try:
                resultado = future.result(timeout=30)
                resultados.append(resultado)
            except Exception as e:
                index = futures[future]
                resultados.append({
                    'index': index,
                    'status': 'falha',
                    'token': None,
                    'tempo': 0,
                    'mensagem': f'Erro na execução: {str(e)[:100]}'
                })
    
    resultados.sort(key=lambda x: x['index'])
    
    fim_total = time.time()
    tempo_total = round(fim_total - inicio_total, 2)
    
    sucesso_count = sum(1 for r in resultados if r['status'] == 'sucesso')
    falha_count = len(resultados) - sucesso_count
    tempo_medio = round(sum(r['tempo'] for r in resultados) / len(resultados), 2) if resultados else 0
    
    return jsonify({
        'tempoTotal': tempo_total,
        'tempoMedio': tempo_medio,
        'quantidade': quantidade,
        'sucessos': sucesso_count,
        'falhas': falha_count,
        'maxWorkers': max_workers,
        'resultados': resultados
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)


