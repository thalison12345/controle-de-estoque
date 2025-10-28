from flask import Flask, render_template, request, jsonify
from database import db, init_app
from models import Produto

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///estoque.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

init_app(app)

@app.route('/')
def index():
    return render_template('index.html')

# API endpoints
@app.route('/api/produtos', methods=['GET'])
def get_produtos():
    produtos = Produto.query.all()
    return jsonify([produto.to_dict() for produto in produtos])

@app.route('/api/produtos', methods=['POST'])
def add_produto():
    data = request.get_json()
    
    novo_produto = Produto(
        nome=data['nome'],
        descricao=data.get('descricao', ''),
        preco=float(data['preco']),
        quantidade=int(data['quantidade']),
        categoria=data.get('categoria', '')
    )
    
    db.session.add(novo_produto)
    db.session.commit()
    
    return jsonify(novo_produto.to_dict()), 201

@app.route('/api/produtos/<int:id>', methods=['PUT'])
def update_produto(id):
    produto = Produto.query.get_or_404(id)
    data = request.get_json()
    
    produto.nome = data.get('nome', produto.nome)
    produto.descricao = data.get('descricao', produto.descricao)
    produto.preco = float(data.get('preco', produto.preco))
    produto.quantidade = int(data.get('quantidade', produto.quantidade))
    produto.categoria = data.get('categoria', produto.categoria)
    
    db.session.commit()
    
    return jsonify(produto.to_dict())

@app.route('/api/produtos/<int:id>', methods=['DELETE'])
def delete_produto(id):
    produto = Produto.query.get_or_404(id)
    db.session.delete(produto)
    db.session.commit()
    
    return jsonify({'message': 'Produto deletado com sucesso'})

if __name__ == '__main__':
    app.run(debug=True)